package com.swiggy.breaksure.campus;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CollectionWindowRepository extends JpaRepository<CollectionWindow, Long> {
    List<CollectionWindow> findByCampusId(Long campusId);
    List<CollectionWindow> findByCampusIdAndIsActiveTrue(Long campusId);
}

