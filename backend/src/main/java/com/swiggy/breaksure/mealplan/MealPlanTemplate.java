package com.swiggy.breaksure.mealplan;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "meal_plan_templates")
public class MealPlanTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "collection_window_id", nullable = false)
    private Long collectionWindowId;

    @Column(name = "restaurant_id", nullable = false)
    private Long restaurantId;

    @Column(name = "pickup_point_id", nullable = false)
    private Long pickupPointId;

    @Column(name = "break_menu_item_id", nullable = false)
    private Long breakMenuItemId;

    @Column(nullable = false)
    private int quantity = 1;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getCollectionWindowId() { return collectionWindowId; }
    public void setCollectionWindowId(Long collectionWindowId) { this.collectionWindowId = collectionWindowId; }
    public Long getRestaurantId() { return restaurantId; }
    public void setRestaurantId(Long restaurantId) { this.restaurantId = restaurantId; }
    public Long getPickupPointId() { return pickupPointId; }
    public void setPickupPointId(Long pickupPointId) { this.pickupPointId = pickupPointId; }
    public Long getBreakMenuItemId() { return breakMenuItemId; }
    public void setBreakMenuItemId(Long breakMenuItemId) { this.breakMenuItemId = breakMenuItemId; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; this.updatedAt = Instant.now(); }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

