package com.swiggy.breaksure.restaurant;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BreakMenuItemRepository extends JpaRepository<BreakMenuItem, Long> {
    List<BreakMenuItem> findByRestaurantId(Long restaurantId);
    List<BreakMenuItem> findByRestaurantIdAndIsAvailableTrue(Long restaurantId);
}

