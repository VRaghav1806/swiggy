package com.swiggy.breaksure.payment;

import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.order.*;
import com.swiggy.breaksure.qr.QrService;
import com.swiggy.breaksure.slot.SlotInstance;
import com.swiggy.breaksure.slot.SlotInstanceRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final SlotInstanceRepository slotRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final QrService qrService;

    @Value("${breaksure.payment.mode:SIMULATOR}")
    private String paymentMode;

    @Value("${breaksure.payment.razorpay-webhook-secret:dev-webhook-secret}")
    private String webhookSecret;

    public PaymentService(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            SlotInstanceRepository slotRepository,
            OrderStatusHistoryRepository historyRepository,
            QrService qrService) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.slotRepository = slotRepository;
        this.historyRepository = historyRepository;
        this.qrService = qrService;
    }

    public record PaymentSessionDto(String gateway, String gatewayOrderId, int amountPaise) {}

    @Transactional
    public PaymentSessionDto initiatePayment(Order order) {
        Payment payment = new Payment();
        payment.setOrderId(order.getId());
        payment.setGateway(paymentMode);
        payment.setGatewayOrderId("gw_ord_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        payment.setAmountPaise(order.getTotalAmountPaise());
        payment.setStatus("INITIATED");
        paymentRepository.save(payment);
        return new PaymentSessionDto(payment.getGateway(), payment.getGatewayOrderId(), payment.getAmountPaise());
    }

    @Transactional
    public void handlePaymentCaptured(String gatewayOrderId, String gatewayPaymentId, String webhookEventId) {
        if (webhookEventId != null && paymentRepository.existsByWebhookEventId(webhookEventId)) {
            return; // Idempotent replay
        }
        Payment payment = paymentRepository.findByGatewayOrderId(gatewayOrderId)
                .orElseThrow(() -> BreakSureException.notFound("Payment record not found."));

        if ("CAPTURED".equals(payment.getStatus())) {
            return;
        }

        Order order = orderRepository.findById(payment.getOrderId())
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));
        SlotInstance slot = slotRepository.findByIdForUpdate(order.getSlotInstanceId())
                .orElseThrow(() -> BreakSureException.notFound("Slot not found."));

        if (order.getStatus() == OrderStatus.PENDING_PAYMENT) {
            slot.setReservedCount(Math.max(0, slot.getReservedCount() - 1));
            slot.setConfirmedCount(slot.getConfirmedCount() + 1);
            slotRepository.save(slot);

            payment.setStatus("CAPTURED");
            payment.setGatewayPaymentId(gatewayPaymentId);
            payment.setWebhookEventId(webhookEventId);
            paymentRepository.save(payment);

            order.setStatus(OrderStatus.CONFIRMED);
            order.setHoldExpiresAt(null);
            orderRepository.save(order);

            qrService.issuePassForOrder(order.getId());
            historyRepository.save(new OrderStatusHistory(
                    order.getId(), OrderStatus.PENDING_PAYMENT, OrderStatus.CONFIRMED, null, "Payment captured"));
        } else if (order.getStatus() == OrderStatus.EXPIRED) {
            if (slot.getRemainingCapacity() > 0 && Instant.now().isBefore(slot.getOrderCutoffAt())) {
                slot.setConfirmedCount(slot.getConfirmedCount() + 1);
                slotRepository.save(slot);

                payment.setStatus("CAPTURED");
                payment.setGatewayPaymentId(gatewayPaymentId);
                payment.setWebhookEventId(webhookEventId);
                paymentRepository.save(payment);

                order.setStatus(OrderStatus.CONFIRMED);
                order.setHoldExpiresAt(null);
                orderRepository.save(order);

                qrService.issuePassForOrder(order.getId());
                historyRepository.save(new OrderStatusHistory(
                        order.getId(), OrderStatus.EXPIRED, OrderStatus.CONFIRMED, null, "Late payment recovered"));
            } else {
                payment.setStatus("REFUNDED");
                payment.setGatewayPaymentId(gatewayPaymentId);
                payment.setWebhookEventId(webhookEventId);
                paymentRepository.save(payment);
            }
        }
    }

    @Transactional
    public void handlePaymentFailed(String gatewayOrderId, String webhookEventId) {
        if (webhookEventId != null && paymentRepository.existsByWebhookEventId(webhookEventId)) {
            return;
        }
        Payment payment = paymentRepository.findByGatewayOrderId(gatewayOrderId)
                .orElseThrow(() -> BreakSureException.notFound("Payment record not found."));
        Order order = orderRepository.findById(payment.getOrderId())
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));

        if (order.getStatus() == OrderStatus.PENDING_PAYMENT) {
            SlotInstance slot = slotRepository.findByIdForUpdate(order.getSlotInstanceId())
                    .orElseThrow(() -> BreakSureException.notFound("Slot not found."));
            slot.setReservedCount(Math.max(0, slot.getReservedCount() - 1));
            slotRepository.save(slot);

            payment.setStatus("FAILED");
            payment.setWebhookEventId(webhookEventId);
            paymentRepository.save(payment);

            order.setStatus(OrderStatus.PAYMENT_FAILED);
            order.setHoldExpiresAt(null);
            orderRepository.save(order);
            historyRepository.save(new OrderStatusHistory(
                    order.getId(), OrderStatus.PENDING_PAYMENT, OrderStatus.PAYMENT_FAILED, null, "Payment failed"));
        }
    }

    @Transactional
    public void markRefunded(Long orderId) {
        paymentRepository.findByOrderId(orderId).ifPresent(p -> {
            if ("CAPTURED".equals(p.getStatus())) {
                p.setStatus("REFUNDED");
                paymentRepository.save(p);
            }
        });
    }

    public boolean verifyRazorpaySignature(String rawBody, String signatureHeader) {
        if (signatureHeader == null || signatureHeader.isBlank()) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(rawBody.getBytes(StandardCharsets.UTF_8));
            String expected = HexFormat.of().formatHex(digest);
            return MessageDigest.isEqual(
                    expected.getBytes(StandardCharsets.UTF_8),
                    signatureHeader.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            return false;
        }
    }
}

