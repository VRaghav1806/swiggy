package com.swiggy.breaksure.campus;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PickupPointRepository extends JpaRepository<PickupPoint, Long> {
    List<PickupPoint> findByCampusId(Long campusId);
    List<PickupPoint> findByCampusIdAndIsActiveTrue(Long campusId);
}

