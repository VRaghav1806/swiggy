package com.swiggy.breaksure.restaurant;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    Optional<Restaurant> findByOwnerUserId(Long ownerUserId);
    List<Restaurant> findByApprovalStatus(String approvalStatus);
}

