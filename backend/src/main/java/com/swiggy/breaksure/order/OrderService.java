package com.swiggy.breaksure.order;

import com.swiggy.breaksure.auth.Student;
import com.swiggy.breaksure.auth.StudentRepository;
import com.swiggy.breaksure.campus.PickupPoint;
import com.swiggy.breaksure.campus.PickupPointRepository;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.mealplan.DailyMealEntryRepository;
import com.swiggy.breaksure.payment.PaymentService;
import com.swiggy.breaksure.qr.QrService;
import com.swiggy.breaksure.restaurant.*;
import com.swiggy.breaksure.slot.SlotInstance;
import com.swiggy.breaksure.slot.SlotInstanceRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final OrderStateTransitionValidator transitionValidator;
    private final SlotInstanceRepository slotRepository;
    private final StudentRepository studentRepository;
    private final BreakMenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final PickupPointRepository pickupPointRepository;
    private final PaymentService paymentService;
    private final QrService qrService;
    private final DailyMealEntryRepository dailyMealEntryRepository;

    @Value("${breaksure.order.hold-ttl-minutes:5}")
    private int holdTtlMinutes;

    @Value("${breaksure.order.max-items-per-order:3}")
    private int maxItemsPerOrder;

    public OrderService(
            OrderRepository orderRepository,
            OrderStatusHistoryRepository historyRepository,
            OrderStateTransitionValidator transitionValidator,
            SlotInstanceRepository slotRepository,
            StudentRepository studentRepository,
            BreakMenuItemRepository menuItemRepository,
            RestaurantRepository restaurantRepository,
            PickupPointRepository pickupPointRepository,
            PaymentService paymentService,
            QrService qrService,
            DailyMealEntryRepository dailyMealEntryRepository) {
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
        this.transitionValidator = transitionValidator;
        this.slotRepository = slotRepository;
        this.studentRepository = studentRepository;
        this.menuItemRepository = menuItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.pickupPointRepository = pickupPointRepository;
        this.paymentService = paymentService;
        this.qrService = qrService;
        this.dailyMealEntryRepository = dailyMealEntryRepository;
    }

    public record OrderItemInput(Long menuItemId, int quantity) {}
    public record PlaceOrderResult(Order order, PaymentService.PaymentSessionDto paymentSession) {}
    public record OrderDetailDto(
            Order order,
            String restaurantName,
            String pickupPointName,
            String pickupPointLocation,
            Instant windowStartAt,
            Instant windowEndAt,
            Instant orderCutoffAt,
            String pickupToken,
            List<OrderStatusHistory> history
    ) {}
    public record PrepSummaryResponse(
            List<OrderRepository.PrepSummaryRow> summary,
            List<Order> orders
    ) {}

    @Transactional
    public PlaceOrderResult placeOrderWithSlotHold(
            Long userId, Long slotInstanceId, List<OrderItemInput> itemInputs, String idempotencyKey) {

        Optional<Order> existing = orderRepository.findByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) {
            return new PlaceOrderResult(existing.get(), null);
        }

        Student student = studentRepository.findByUserId(userId)
                .filter(Student::isCampusVerified)
                .orElseThrow(() -> BreakSureException.forbidden("STUDENT_NOT_VERIFIED", "Verified student profile required."));

        int totalItems = itemInputs.stream().mapToInt(OrderItemInput::quantity).sum();
        if (totalItems <= 0 || totalItems > maxItemsPerOrder) {
            throw BreakSureException.badRequest("INVALID_ITEM_COUNT",
                    "Each BreakSure order must contain between 1 and " + maxItemsPerOrder + " items.");
        }

        SlotInstance slot = slotRepository.findByIdForUpdate(slotInstanceId)
                .orElseThrow(() -> BreakSureException.notFound("Collection slot not found."));

        if (!slot.getCampusId().equals(student.getCampusId())) {
            throw BreakSureException.forbidden("WRONG_CAMPUS", "This slot does not belong to your verified campus.");
        }
        if (!"OPEN".equals(slot.getStatus()) || !Instant.now().isBefore(slot.getOrderCutoffAt())) {
            throw BreakSureException.conflict("SLOT_CLOSED", "Ordering cutoff for this slot has passed or slot is paused.");
        }
        if (slot.getRemainingCapacity() <= 0) {
            throw BreakSureException.conflict("SLOT_FULL", "No remaining capacity for this restaurant in this window.");
        }

        slot.setReservedCount(slot.getReservedCount() + 1);
        slotRepository.save(slot);

        Order order = new Order();
        order.setOrderRef("BS-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + ThreadLocalRandom.current().nextInt(1000, 9999));
        order.setIdempotencyKey(idempotencyKey);
        order.setStudentId(student.getId());
        order.setSlotInstanceId(slot.getId());
        order.setRestaurantId(slot.getRestaurantId());
        order.setPickupPointId(slot.getPickupPointId());
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setHoldExpiresAt(Instant.now().plusSeconds(holdTtlMinutes * 60L));

        int totalPaise = 0;
        for (OrderItemInput in : itemInputs) {
            if (in.quantity() <= 0) {
                throw BreakSureException.badRequest("INVALID_QUANTITY", "Quantity must be positive.");
            }
            BreakMenuItem menu = menuItemRepository.findById(in.menuItemId())
                    .filter(m -> m.getRestaurantId().equals(slot.getRestaurantId()) && m.isAvailable())
                    .orElseThrow(() -> BreakSureException.badRequest("ITEM_UNAVAILABLE", "Menu item unavailable for this restaurant."));

            OrderItem oi = new OrderItem();
            oi.setBreakMenuItemId(menu.getId());
            oi.setItemNameSnapshot(menu.getName());
            oi.setUnitPricePaise(menu.getPricePaise());
            oi.setQuantity(in.quantity());
            order.addItem(oi);
            totalPaise += menu.getPricePaise() * in.quantity();
        }
        order.setTotalAmountPaise(totalPaise);
        order = orderRepository.save(order);

        historyRepository.save(new OrderStatusHistory(
                order.getId(), null, OrderStatus.PENDING_PAYMENT, userId, "Slot hold acquired"));

        PaymentService.PaymentSessionDto session = paymentService.initiatePayment(order);
        return new PlaceOrderResult(order, session);
    }

    @Transactional
    public Order cancelOrderByStudent(Long userId, Long orderId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> BreakSureException.forbidden("NOT_STUDENT", "Student profile not found."));
        Order order = orderRepository.findById(orderId)
                .filter(o -> o.getStudentId().equals(student.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));

        SlotInstance slot = slotRepository.findByIdForUpdate(order.getSlotInstanceId())
                .orElseThrow(() -> BreakSureException.notFound("Slot not found."));

        if (!Instant.now().isBefore(slot.getOrderCutoffAt())) {
            throw BreakSureException.conflict("CUTOFF_PASSED",
                    "Cancellation window has closed because restaurant preparation cutoff has passed.");
        }

        transitionValidator.validate(order.getStatus(), OrderStatus.CANCELLED);
        OrderStatus prev = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationReason("Cancelled by student before cutoff");
        orderRepository.save(order);

        slot.setConfirmedCount(Math.max(0, slot.getConfirmedCount() - 1));
        slotRepository.save(slot);

        qrService.revokePassForOrder(order.getId(), "REVOKED");
        paymentService.markRefunded(order.getId());
        order.setStatus(OrderStatus.REFUNDED);
        orderRepository.save(order);

        dailyMealEntryRepository.findByOrderId(order.getId()).ifPresent(entry -> {
            entry.setStatus("CANCELLED");
            dailyMealEntryRepository.save(entry);
        });

        historyRepository.save(new OrderStatusHistory(order.getId(), prev, OrderStatus.CANCELLED, userId, "Student cancelled"));
        historyRepository.save(new OrderStatusHistory(order.getId(), OrderStatus.CANCELLED, OrderStatus.REFUNDED, null, "Auto-refunded"));
        return order;
    }

    @Transactional
    public Order cancelOrderServiceRecovery(Long adminUserId, Long orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));
        transitionValidator.validate(order.getStatus(), OrderStatus.CANCELLED);
        OrderStatus prev = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationReason(reason != null ? reason : "Service recovery refund");
        orderRepository.save(order);

        qrService.revokePassForOrder(order.getId(), "REVOKED");
        paymentService.markRefunded(order.getId());
        order.setStatus(OrderStatus.REFUNDED);
        orderRepository.save(order);

        dailyMealEntryRepository.findByOrderId(order.getId()).ifPresent(entry -> {
            entry.setStatus("CANCELLED");
            dailyMealEntryRepository.save(entry);
        });

        historyRepository.save(new OrderStatusHistory(order.getId(), prev, OrderStatus.CANCELLED, adminUserId, reason));
        historyRepository.save(new OrderStatusHistory(order.getId(), OrderStatus.CANCELLED, OrderStatus.REFUNDED, adminUserId, "Service recovery refund"));
        return order;
    }

    @Transactional
    public Order transitionByRestaurant(Long ownerUserId, Long orderId, OrderStatus target, String dispatchReference) {
        Restaurant r = restaurantRepository.findByOwnerUserId(ownerUserId)
                .orElseThrow(() -> BreakSureException.forbidden("NO_RESTAURANT", "Restaurant not found."));
        Order order = orderRepository.findById(orderId)
                .filter(o -> o.getRestaurantId().equals(r.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));

        if (target != OrderStatus.PREPARING && target != OrderStatus.READY_FOR_DISPATCH && target != OrderStatus.DISPATCHED) {
            throw BreakSureException.forbidden("INVALID_ROLE_ACTION", "Restaurant cannot set status " + target);
        }

        OrderStatus prev = order.getStatus();
        transitionValidator.validate(prev, target);
        order.setStatus(target);
        if (dispatchReference != null && !dispatchReference.isBlank()) {
            order.setDispatchReference(dispatchReference);
        }
        orderRepository.save(order);
        historyRepository.save(new OrderStatusHistory(order.getId(), prev, target, ownerUserId, dispatchReference));
        return order;
    }

    @Transactional
    public int bulkTransitionSlot(Long ownerUserId, Long slotId, OrderStatus target) {
        Restaurant r = restaurantRepository.findByOwnerUserId(ownerUserId)
                .orElseThrow(() -> BreakSureException.forbidden("NO_RESTAURANT", "Restaurant not found."));
        List<Order> orders = orderRepository.findBySlotInstanceIdOrderByCreatedAtAsc(slotId);
        int count = 0;
        for (Order o : orders) {
            if (!o.getRestaurantId().equals(r.getId())) continue;
            if ((target == OrderStatus.PREPARING && o.getStatus() == OrderStatus.CONFIRMED)
                    || (target == OrderStatus.READY_FOR_DISPATCH && o.getStatus() == OrderStatus.PREPARING)
                    || (target == OrderStatus.DISPATCHED && o.getStatus() == OrderStatus.READY_FOR_DISPATCH)) {
                OrderStatus prev = o.getStatus();
                o.setStatus(target);
                orderRepository.save(o);
                historyRepository.save(new OrderStatusHistory(o.getId(), prev, target, ownerUserId, "Bulk slot update"));
                count++;
            }
        }
        return count;
    }

    public PrepSummaryResponse getPrepSummary(Long ownerUserId, Long slotId) {
        Restaurant r = restaurantRepository.findByOwnerUserId(ownerUserId)
                .orElseThrow(() -> BreakSureException.forbidden("NO_RESTAURANT", "Restaurant not found."));
        SlotInstance slot = slotRepository.findById(slotId)
                .filter(s -> s.getRestaurantId().equals(r.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Slot not found."));
        return new PrepSummaryResponse(
                orderRepository.findPrepSummaryBySlot(slot.getId()),
                orderRepository.findBySlotInstanceIdOrderByCreatedAtAsc(slot.getId())
        );
    }

    public List<Order> getStudentOrders(Long userId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> BreakSureException.forbidden("NOT_STUDENT", "Student profile not found."));
        return orderRepository.findByStudentIdOrderByCreatedAtDesc(student.getId());
    }

    public OrderDetailDto getStudentOrderDetail(Long userId, Long orderId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> BreakSureException.forbidden("NOT_STUDENT", "Student profile not found."));
        Order order = orderRepository.findById(orderId)
                .filter(o -> o.getStudentId().equals(student.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));

        SlotInstance slot = slotRepository.findById(order.getSlotInstanceId()).orElseThrow();
        Restaurant r = restaurantRepository.findById(order.getRestaurantId()).orElseThrow();
        PickupPoint pp = pickupPointRepository.findById(order.getPickupPointId()).orElseThrow();
        String token = qrService.getRawTokenForOrder(order.getId());
        List<OrderStatusHistory> history = historyRepository.findByOrderIdOrderByChangedAtAsc(order.getId());

        return new OrderDetailDto(
                order,
                r.getName(),
                pp.getName(),
                pp.getLocationDetails(),
                slot.getWindowStartAt(),
                slot.getWindowEndAt(),
                slot.getOrderCutoffAt(),
                token,
                history
        );
    }
}

