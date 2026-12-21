package com.swiggy.breaksure.qr;

import com.swiggy.breaksure.auth.UserPrincipal;
import com.swiggy.breaksure.campus.PickupStaffProfile;
import com.swiggy.breaksure.campus.PickupStaffProfileRepository;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.order.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pickup")
@PreAuthorize("hasRole('PICKUP_STAFF')")
public class PickupController {

    private final PickupStaffProfileRepository staffRepository;
    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final OrderStateTransitionValidator transitionValidator;
    private final QrService qrService;

    public PickupController(
            PickupStaffProfileRepository staffRepository,
            OrderRepository orderRepository,
            OrderStatusHistoryRepository historyRepository,
            OrderStateTransitionValidator transitionValidator,
            QrService qrService) {
        this.staffRepository = staffRepository;
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
        this.transitionValidator = transitionValidator;
        this.qrService = qrService;
    }

    public record VerifyQrRequest(@NotBlank String pickupToken) {}

    @GetMapping("/orders")
    public ApiResponse<List<Order>> listAssignedOrders(@AuthenticationPrincipal UserPrincipal principal) {
        Long pickupPointId = getAssignedPickupPointId(principal.userId());
        return ApiResponse.ok(orderRepository.findByPickupPointIdOrderByCreatedAtDesc(pickupPointId));
    }

    @PostMapping("/orders/{orderId}/arrive")
    @Transactional
    public ApiResponse<Order> markArrived(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long orderId) {
        Long pickupPointId = getAssignedPickupPointId(principal.userId());
        Order order = orderRepository.findById(orderId)
                .filter(o -> o.getPickupPointId().equals(pickupPointId))
                .orElseThrow(() -> BreakSureException.notFound("Order not found at your pickup point."));

        OrderStatus prev = order.getStatus();
        transitionValidator.validate(prev, OrderStatus.READY_FOR_COLLECTION);
        order.setStatus(OrderStatus.READY_FOR_COLLECTION);
        orderRepository.save(order);
        historyRepository.save(new OrderStatusHistory(
                order.getId(), prev, OrderStatus.READY_FOR_COLLECTION, principal.userId(), "Checked in at pickup point"));
        return ApiResponse.ok(order);
    }

    @PostMapping("/verify-qr")
    public ApiResponse<QrService.QrVerificationResult> verifyQr(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody VerifyQrRequest req) {
        Long pickupPointId = getAssignedPickupPointId(principal.userId());
        return ApiResponse.ok(qrService.verifyAndCollect(req.pickupToken(), principal.userId(), pickupPointId));
    }

    private Long getAssignedPickupPointId(Long userId) {
        return staffRepository.findByUserId(userId)
                .map(PickupStaffProfile::getPickupPointId)
                .orElseThrow(() -> BreakSureException.forbidden("NO_PICKUP_POINT", "No pickup point assigned."));
    }
}

