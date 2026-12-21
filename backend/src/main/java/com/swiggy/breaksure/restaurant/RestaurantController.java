package com.swiggy.breaksure.restaurant;

import com.swiggy.breaksure.auth.UserPrincipal;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.mealplan.MealPlanTemplateRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/restaurant")
@PreAuthorize("hasRole('RESTAURANT_OWNER')")
public class RestaurantController {

    private final RestaurantRepository restaurantRepository;
    private final BreakMenuItemRepository menuItemRepository;
    private final MealPlanTemplateRepository templateRepository;

    public RestaurantController(
            RestaurantRepository restaurantRepository,
            BreakMenuItemRepository menuItemRepository,
            MealPlanTemplateRepository templateRepository) {
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.templateRepository = templateRepository;
    }

    public record TieUpStatsDto(long activeSubscribersCount) {}

    @GetMapping("/tieup-stats")
    public ApiResponse<TieUpStatsDto> getTieUpStats(@AuthenticationPrincipal UserPrincipal principal) {
        Restaurant r = getOwnedRestaurant(principal.userId());
        return ApiResponse.ok(new TieUpStatsDto(templateRepository.countByRestaurantIdAndIsActiveTrue(r.getId())));
    }

    public record MenuItemRequest(
            @NotBlank String name,
            String description,
            @Min(100) int pricePaise,
            boolean isVeg,
            Boolean isAvailable
    ) {}

    @GetMapping("/menu")
    public ApiResponse<List<BreakMenuItem>> listMenu(@AuthenticationPrincipal UserPrincipal principal) {
        Restaurant r = getOwnedRestaurant(principal.userId());
        return ApiResponse.ok(menuItemRepository.findByRestaurantId(r.getId()));
    }

    @PostMapping("/menu")
    public ResponseEntity<ApiResponse<BreakMenuItem>> createMenuItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MenuItemRequest req) {
        Restaurant r = getOwnedRestaurant(principal.userId());
        BreakMenuItem item = new BreakMenuItem();
        item.setRestaurantId(r.getId());
        item.setName(req.name());
        item.setDescription(req.description());
        item.setPricePaise(req.pricePaise());
        item.setVeg(req.isVeg());
        item.setAvailable(req.isAvailable() == null || req.isAvailable());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(menuItemRepository.save(item)));
    }

    @PutMapping("/menu/{itemId}")
    public ApiResponse<BreakMenuItem> updateMenuItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId,
            @Valid @RequestBody MenuItemRequest req) {
        Restaurant r = getOwnedRestaurant(principal.userId());
        BreakMenuItem item = menuItemRepository.findById(itemId)
                .filter(i -> i.getRestaurantId().equals(r.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Menu item not found."));
        item.setName(req.name());
        item.setDescription(req.description());
        item.setPricePaise(req.pricePaise());
        item.setVeg(req.isVeg());
        if (req.isAvailable() != null) {
            item.setAvailable(req.isAvailable());
        }
        return ApiResponse.ok(menuItemRepository.save(item));
    }

    private Restaurant getOwnedRestaurant(Long userId) {
        return restaurantRepository.findByOwnerUserId(userId)
                .orElseThrow(() -> BreakSureException.forbidden("NO_RESTAURANT", "No restaurant profile linked to this account."));
    }
}

