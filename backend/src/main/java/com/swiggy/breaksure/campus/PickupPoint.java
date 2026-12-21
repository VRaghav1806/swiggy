package com.swiggy.breaksure.campus;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "pickup_points")
public class PickupPoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "campus_id", nullable = false)
    private Long campusId;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "location_details", nullable = false)
    private String locationDetails;

    @Column(name = "open_time", nullable = false)
    private LocalTime openTime;

    @Column(name = "close_time", nullable = false)
    private LocalTime closeTime;

    @Column(name = "max_concurrent_orders", nullable = false)
    private int maxConcurrentOrders;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    public Long getId() { return id; }
    public Long getCampusId() { return campusId; }
    public void setCampusId(Long campusId) { this.campusId = campusId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLocationDetails() { return locationDetails; }
    public void setLocationDetails(String locationDetails) { this.locationDetails = locationDetails; }
    public LocalTime getOpenTime() { return openTime; }
    public void setOpenTime(LocalTime openTime) { this.openTime = openTime; }
    public LocalTime getCloseTime() { return closeTime; }
    public void setCloseTime(LocalTime closeTime) { this.closeTime = closeTime; }
    public int getMaxConcurrentOrders() { return maxConcurrentOrders; }
    public void setMaxConcurrentOrders(int maxConcurrentOrders) { this.maxConcurrentOrders = maxConcurrentOrders; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
}

