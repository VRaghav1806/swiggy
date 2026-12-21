package com.swiggy.breaksure.slot;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "slot_instances")
public class SlotInstance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "campus_id", nullable = false)
    private Long campusId;

    @Column(name = "pickup_point_id", nullable = false)
    private Long pickupPointId;

    @Column(name = "restaurant_id", nullable = false)
    private Long restaurantId;

    @Column(name = "collection_window_id", nullable = false)
    private Long collectionWindowId;

    @Column(name = "slot_date", nullable = false)
    private LocalDate slotDate;

    @Column(name = "window_start_at", nullable = false)
    private Instant windowStartAt;

    @Column(name = "window_end_at", nullable = false)
    private Instant windowEndAt;

    @Column(name = "order_cutoff_at", nullable = false)
    private Instant orderCutoffAt;

    @Column(name = "max_capacity", nullable = false)
    private int maxCapacity;

    @Column(name = "reserved_count", nullable = false)
    private int reservedCount = 0;

    @Column(name = "confirmed_count", nullable = false)
    private int confirmedCount = 0;

    @Column(nullable = false, length = 20)
    private String status = "OPEN";

    public int getRemainingCapacity() {
        return Math.max(0, maxCapacity - (reservedCount + confirmedCount));
    }

    public Long getId() { return id; }
    public Long getCampusId() { return campusId; }
    public void setCampusId(Long campusId) { this.campusId = campusId; }
    public Long getPickupPointId() { return pickupPointId; }
    public void setPickupPointId(Long pickupPointId) { this.pickupPointId = pickupPointId; }
    public Long getRestaurantId() { return restaurantId; }
    public void setRestaurantId(Long restaurantId) { this.restaurantId = restaurantId; }
    public Long getCollectionWindowId() { return collectionWindowId; }
    public void setCollectionWindowId(Long collectionWindowId) { this.collectionWindowId = collectionWindowId; }
    public LocalDate getSlotDate() { return slotDate; }
    public void setSlotDate(LocalDate slotDate) { this.slotDate = slotDate; }
    public Instant getWindowStartAt() { return windowStartAt; }
    public void setWindowStartAt(Instant windowStartAt) { this.windowStartAt = windowStartAt; }
    public Instant getWindowEndAt() { return windowEndAt; }
    public void setWindowEndAt(Instant windowEndAt) { this.windowEndAt = windowEndAt; }
    public Instant getOrderCutoffAt() { return orderCutoffAt; }
    public void setOrderCutoffAt(Instant orderCutoffAt) { this.orderCutoffAt = orderCutoffAt; }
    public int getMaxCapacity() { return maxCapacity; }
    public void setMaxCapacity(int maxCapacity) { this.maxCapacity = maxCapacity; }
    public int getReservedCount() { return reservedCount; }
    public void setReservedCount(int reservedCount) { this.reservedCount = reservedCount; }
    public int getConfirmedCount() { return confirmedCount; }
    public void setConfirmedCount(int confirmedCount) { this.confirmedCount = confirmedCount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

