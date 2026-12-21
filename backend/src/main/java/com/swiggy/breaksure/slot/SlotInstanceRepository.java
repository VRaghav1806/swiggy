package com.swiggy.breaksure.slot;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SlotInstanceRepository extends JpaRepository<SlotInstance, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM SlotInstance s WHERE s.id = :id")
    Optional<SlotInstance> findByIdForUpdate(@Param("id") Long id);

    List<SlotInstance> findByCampusIdAndSlotDateOrderByWindowStartAtAsc(Long campusId, LocalDate slotDate);

    List<SlotInstance> findByRestaurantIdAndSlotDateOrderByWindowStartAtAsc(Long restaurantId, LocalDate slotDate);

    boolean existsByRestaurantIdAndPickupPointIdAndCollectionWindowIdAndSlotDate(
            Long restaurantId, Long pickupPointId, Long collectionWindowId, LocalDate slotDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM SlotInstance s WHERE s.restaurantId = :restaurantId AND s.pickupPointId = :pickupPointId " +
           "AND s.collectionWindowId = :windowId AND s.slotDate = :slotDate")
    Optional<SlotInstance> findForTieUpLock(
            @Param("restaurantId") Long restaurantId,
            @Param("pickupPointId") Long pickupPointId,
            @Param("windowId") Long windowId,
            @Param("slotDate") LocalDate slotDate);
}

