package com.swiggy.breaksure.order;

import com.swiggy.breaksure.auth.Student;
import com.swiggy.breaksure.auth.StudentRepository;
import com.swiggy.breaksure.auth.UserPrincipal;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.restaurant.BreakMenuItem;
import com.swiggy.breaksure.restaurant.BreakMenuItemRepository;
import com.swiggy.breaksure.slot.SlotService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentOrderController {

    private final SlotService slotService;
    private final StudentRepository studentRepository;
    private final BreakMenuItemRepository menuItemRepository;
    private final OrderService orderService;

    public StudentOrderController(
            SlotService slotService,
            StudentRepository studentRepository,
            BreakMenuItemRepository menuItemRepository,
            OrderService orderService) {
        this.slotService = slotService;
        this.studentRepository = studentRepository;
        this.menuItemRepository = menuItemRepository;
        this.orderService = orderService;
    }

    public record PlaceOrderRequest(
            @NotNull Long slotInstanceId,
            @NotEmpty List<OrderService.OrderItemInput> items,
            @NotBlank String idempotencyKey
    ) {}

    @GetMapping("/slots")
    public ApiResponse<List<SlotService.SlotViewDto>> getSlots(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) LocalDate date) {
        Student s = studentRepository.findByUserId(principal.userId())
                .orElseThrow(() -> BreakSureException.forbidden("NOT_STUDENT", "Student profile not found."));
        LocalDate target = date != null ? date : LocalDate.now();
        return ApiResponse.ok(slotService.getCampusSlots(s.getCampusId(), target));
    }

    @GetMapping("/restaurants/{restaurantId}/menu")
    public ApiResponse<List<BreakMenuItem>> getRestaurantMenu(@PathVariable Long restaurantId) {
        return ApiResponse.ok(menuItemRepository.findByRestaurantIdAndIsAvailableTrue(restaurantId));
    }

    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<OrderService.PlaceOrderResult>> placeOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PlaceOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(orderService.placeOrderWithSlotHold(
                        principal.userId(), req.slotInstanceId(), req.items(), req.idempotencyKey())));
    }

    @GetMapping("/orders")
    public ApiResponse<List<Order>> listOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(orderService.getStudentOrders(principal.userId()));
    }

    @GetMapping("/orders/{orderId}")
    public ApiResponse<OrderService.OrderDetailDto> getOrderDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long orderId) {
        return ApiResponse.ok(orderService.getStudentOrderDetail(principal.userId(), orderId));
    }

    @PostMapping("/orders/{orderId}/cancel")
    public ApiResponse<Order> cancelOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long orderId) {
        return ApiResponse.ok(orderService.cancelOrderByStudent(principal.userId(), orderId));
    }
}

