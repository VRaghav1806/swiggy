package com.swiggy.breaksure.mealplan;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "daily_meal_entries")
public class DailyMealEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "slot_date", nullable = false)
    private LocalDate slotDate;

    @Column(name = "collection_window_id", nullable = false)
    private Long collectionWindowId;

    @Column(name = "template_id")
    private Long templateId;

    @Column(name = "slot_instance_id")
    private Long slotInstanceId;

    @Column(name = "restaurant_id", nullable = false)
    private Long restaurantId;

    @Column(name = "pickup_point_id", nullable = false)
    private Long pickupPointId;

    @Column(name = "break_menu_item_id", nullable = false)
    private Long breakMenuItemId;

    @Column(name = "meal_name_snapshot", nullable = false, length = 120)
    private String mealNameSnapshot;

    @Column(name = "restaurant_name_snapshot", nullable = false, length = 150)
    private String restaurantNameSnapshot;

    @Column(name = "unit_price_paise", nullable = false)
    private int unitPricePaise;

    @Column(nullable = false)
    private int quantity = 1;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "order_id")
    private Long orderId;

    @Column(name = "monthly_bill_id")
    private Long monthlyBillId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public LocalDate getSlotDate() { return slotDate; }
    public void setSlotDate(LocalDate slotDate) { this.slotDate = slotDate; }
    public Long getCollectionWindowId() { return collectionWindowId; }
    public void setCollectionWindowId(Long collectionWindowId) { this.collectionWindowId = collectionWindowId; }
    public Long getTemplateId() { return templateId; }
    public void setTemplateId(Long templateId) { this.templateId = templateId; }
    public Long getSlotInstanceId() { return slotInstanceId; }
    public void setSlotInstanceId(Long slotInstanceId) { this.slotInstanceId = slotInstanceId; }
    public Long getRestaurantId() { return restaurantId; }
    public void setRestaurantId(Long restaurantId) { this.restaurantId = restaurantId; }
    public Long getPickupPointId() { return pickupPointId; }
    public void setPickupPointId(Long pickupPointId) { this.pickupPointId = pickupPointId; }
    public Long getBreakMenuItemId() { return breakMenuItemId; }
    public void setBreakMenuItemId(Long breakMenuItemId) { this.breakMenuItemId = breakMenuItemId; }
    public String getMealNameSnapshot() { return mealNameSnapshot; }
    public void setMealNameSnapshot(String mealNameSnapshot) { this.mealNameSnapshot = mealNameSnapshot; }
    public String getRestaurantNameSnapshot() { return restaurantNameSnapshot; }
    public void setRestaurantNameSnapshot(String restaurantNameSnapshot) { this.restaurantNameSnapshot = restaurantNameSnapshot; }
    public int getUnitPricePaise() { return unitPricePaise; }
    public void setUnitPricePaise(int unitPricePaise) { this.unitPricePaise = unitPricePaise; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; this.updatedAt = Instant.now(); }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Long getMonthlyBillId() { return monthlyBillId; }
    public void setMonthlyBillId(Long monthlyBillId) { this.monthlyBillId = monthlyBillId; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}

