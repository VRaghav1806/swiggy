package com.swiggy.breaksure.campus;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PickupStaffProfileRepository extends JpaRepository<PickupStaffProfile, Long> {
    Optional<PickupStaffProfile> findByUserId(Long userId);
}

