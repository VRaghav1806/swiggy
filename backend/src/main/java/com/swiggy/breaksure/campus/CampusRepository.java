package com.swiggy.breaksure.campus;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CampusRepository extends JpaRepository<Campus, Long> {
    List<Campus> findByIsActiveTrue();
    Optional<Campus> findByAdminUserId(Long adminUserId);
    boolean existsByCodeIgnoreCase(String code);
}

