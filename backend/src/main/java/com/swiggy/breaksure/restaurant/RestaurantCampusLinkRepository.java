package com.swiggy.breaksure.restaurant;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RestaurantCampusLinkRepository extends JpaRepository<RestaurantCampusLink, Long> {
    List<RestaurantCampusLink> findByIsActiveTrue();
    List<RestaurantCampusLink> findByCampusIdAndIsActiveTrue(Long campusId);
    List<RestaurantCampusLink> findByRestaurantIdAndIsActiveTrue(Long restaurantId);
}

