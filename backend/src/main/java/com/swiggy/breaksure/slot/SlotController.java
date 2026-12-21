package com.swiggy.breaksure.slot;

import com.swiggy.breaksure.auth.UserPrincipal;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.restaurant.Restaurant;
import com.swiggy.breaksure.restaurant.RestaurantRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/restaurant/slots")
@PreAuthorize("hasRole('RESTAURANT_OWNER')")
public class SlotController {

    private final SlotService slotService;
    private final RestaurantRepository restaurantRepository;

    public SlotController(SlotService slotService, RestaurantRepository restaurantRepository) {
        this.slotService = slotService;
        this.restaurantRepository = restaurantRepository;
    }

    public record UpdateCapacityRequest(Integer maxCapacity, String status) {}

    @GetMapping
    public ApiResponse<List<SlotService.SlotViewDto>> listSlots(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) LocalDate date) {
        Restaurant r = restaurantRepository.findByOwnerUserId(principal.userId())
                .orElseThrow(() -> BreakSureException.forbidden("NO_RESTAURANT", "No restaurant linked."));
        LocalDate target = date != null ? date : LocalDate.now();
        return ApiResponse.ok(slotService.getRestaurantSlots(r.getId(), target));
    }

    @PatchMapping("/{slotId}/capacity")
    public ApiResponse<SlotInstance> updateCapacity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long slotId,
            @RequestBody UpdateCapacityRequest req) {
        Restaurant r = restaurantRepository.findByOwnerUserId(principal.userId())
                .orElseThrow(() -> BreakSureException.forbidden("NO_RESTAURANT", "No restaurant linked."));
        return ApiResponse.ok(slotService.updateSlotCapacity(r.getId(), slotId, req.maxCapacity(), req.status()));
    }
}

