package com.swiggy.breaksure.order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByIdempotencyKey(String idempotencyKey);

    List<Order> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    List<Order> findBySlotInstanceIdOrderByCreatedAtAsc(Long slotInstanceId);

    List<Order> findByPickupPointIdAndStatusInOrderByCreatedAtAsc(Long pickupPointId, List<OrderStatus> statuses);

    List<Order> findByPickupPointIdOrderByCreatedAtDesc(Long pickupPointId);

    @Query("SELECT o FROM Order o WHERE o.status = 'PENDING_PAYMENT' AND o.holdExpiresAt < :now")
    List<Order> findExpiredPendingOrders(@Param("now") Instant now);

    @Query("SELECT o FROM Order o JOIN com.swiggy.breaksure.slot.SlotInstance s ON o.slotInstanceId = s.id " +
           "WHERE o.status = 'READY_FOR_COLLECTION' AND s.windowEndAt < :cutoff")
    List<Order> findMissedCollectionCandidates(@Param("cutoff") Instant cutoff);

    @Query(value = """
            SELECT oi.break_menu_item_id AS menuItemId,
                   oi.item_name_snapshot AS mealName,
                   SUM(oi.quantity) AS confirmedQuantity
            FROM order_items oi
            JOIN orders o ON o.id = oi.order_id
            WHERE o.slot_instance_id = :slotInstanceId
              AND o.status IN ('CONFIRMED', 'PREPARING', 'READY_FOR_DISPATCH')
            GROUP BY oi.break_menu_item_id, oi.item_name_snapshot
            ORDER BY confirmedQuantity DESC
            """, nativeQuery = true)
    List<PrepSummaryRow> findPrepSummaryBySlot(@Param("slotInstanceId") Long slotInstanceId);

    interface PrepSummaryRow {
        Long getMenuItemId();
        String getMealName();
        Long getConfirmedQuantity();
    }
}

