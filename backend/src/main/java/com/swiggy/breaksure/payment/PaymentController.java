package com.swiggy.breaksure.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final ObjectMapper objectMapper;

    @Value("${breaksure.payment.mode:SIMULATOR}")
    private String paymentMode;

    public PaymentController(PaymentService paymentService, ObjectMapper objectMapper) {
        this.paymentService = paymentService;
        this.objectMapper = objectMapper;
    }

    public record SimulatorRequest(@NotBlank String gatewayOrderId, boolean success) {}

    @PostMapping("/simulator/complete")
    @PreAuthorize("hasRole('STUDENT')")
    public ApiResponse<String> completeSimulator(@RequestBody SimulatorRequest req) {
        if (!"SIMULATOR".equalsIgnoreCase(paymentMode)) {
            throw BreakSureException.forbidden("SIMULATOR_DISABLED", "Payment simulator is disabled in this environment.");
        }
        String eventId = "sim_evt_" + UUID.randomUUID();
        if (req.success()) {
            String payId = "sim_pay_" + UUID.randomUUID().toString().substring(0, 12);
            paymentService.handlePaymentCaptured(req.gatewayOrderId(), payId, eventId);
            return ApiResponse.ok("CAPTURED");
        } else {
            paymentService.handlePaymentFailed(req.gatewayOrderId(), eventId);
            return ApiResponse.ok("FAILED");
        }
    }

    @PostMapping("/webhook/razorpay")
    public ApiResponse<String> razorpayWebhook(
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestBody String rawBody) throws Exception {
        if (!paymentService.verifyRazorpaySignature(rawBody, signature)) {
            throw BreakSureException.unauthorized("Invalid Razorpay webhook signature.");
        }
        JsonNode root = objectMapper.readTree(rawBody);
        String event = root.path("event").asText();
        JsonNode entity = root.path("payload").path("payment").path("entity");
        String gatewayOrderId = entity.path("order_id").asText();
        String gatewayPaymentId = entity.path("id").asText();
        String eventId = root.path("id").asText(gatewayOrderId + "_" + event);

        if ("payment.captured".equals(event)) {
            paymentService.handlePaymentCaptured(gatewayOrderId, gatewayPaymentId, eventId);
        } else if ("payment.failed".equals(event)) {
            paymentService.handlePaymentFailed(gatewayOrderId, eventId);
        }
        return ApiResponse.ok("PROCESSED");
    }
}

