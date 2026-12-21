package com.swiggy.breaksure.order;

import com.swiggy.breaksure.auth.UserPrincipal;
import com.swiggy.breaksure.common.ApiResponse;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/restaurant")
@PreAuthorize("hasRole('RESTAURANT_OWNER')")
public class RestaurantOrderController {

    private final OrderService orderService;

    public RestaurantOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    public record StatusUpdateRequest(@NotNull OrderStatus status, String dispatchReference) {}

    @GetMapping("/slots/{slotId}/prep-summary")
    public ApiResponse<OrderService.PrepSummaryResponse> getPrepSummary(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long slotId) {
        return ApiResponse.ok(orderService.getPrepSummary(principal.userId(), slotId));
    }

    @PatchMapping("/orders/{orderId}/status")
    public ApiResponse<Order> updateOrderStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long orderId,
            @RequestBody StatusUpdateRequest req) {
        return ApiResponse.ok(orderService.transitionByRestaurant(
                principal.userId(), orderId, req.status(), req.dispatchReference()));
    }

    @PostMapping("/slots/{slotId}/bulk-status")
    public ApiResponse<Integer> bulkUpdateSlot(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long slotId,
            @RequestBody StatusUpdateRequest req) {
        return ApiResponse.ok(orderService.bulkTransitionSlot(principal.userId(), slotId, req.status()));
    }
}

