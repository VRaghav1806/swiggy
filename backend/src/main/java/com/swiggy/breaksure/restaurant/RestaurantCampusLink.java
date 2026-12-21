package com.swiggy.breaksure.restaurant;

import jakarta.persistence.*;

@Entity
@Table(name = "restaurant_campus_links")
public class RestaurantCampusLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "restaurant_id", nullable = false)
    private Long restaurantId;

    @Column(name = "campus_id", nullable = false)
    private Long campusId;

    @Column(name = "pickup_point_id", nullable = false)
    private Long pickupPointId;

    @Column(name = "default_slot_capacity", nullable = false)
    private int defaultSlotCapacity;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    public Long getId() { return id; }
    public Long getRestaurantId() { return restaurantId; }
    public void setRestaurantId(Long restaurantId) { this.restaurantId = restaurantId; }
    public Long getCampusId() { return campusId; }
    public void setCampusId(Long campusId) { this.campusId = campusId; }
    public Long getPickupPointId() { return pickupPointId; }
    public void setPickupPointId(Long pickupPointId) { this.pickupPointId = pickupPointId; }
    public int getDefaultSlotCapacity() { return defaultSlotCapacity; }
    public void setDefaultSlotCapacity(int defaultSlotCapacity) { this.defaultSlotCapacity = defaultSlotCapacity; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
}

