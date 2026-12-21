package com.swiggy.breaksure.qr;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface PickupPassRepository extends JpaRepository<PickupPass, Long> {

    Optional<PickupPass> findByOrderId(Long orderId);

    Optional<PickupPass> findByTokenHash(String tokenHash);

    @Modifying
    @Query("UPDATE PickupPass p SET p.status = 'USED', p.usedAt = :now, p.verifiedByStaffId = :staffId " +
           "WHERE p.tokenHash = :tokenHash AND p.status = 'ACTIVE'")
    int markUsedAtomically(
            @Param("tokenHash") String tokenHash,
            @Param("staffId") Long staffId,
            @Param("now") Instant now);
}

