package com.swiggy.breaksure.mealplan;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "monthly_bills")
public class MonthlyBill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "billing_month", nullable = false, length = 7)
    private String billingMonth;

    @Column(name = "meals_eaten_count", nullable = false)
    private int mealsEatenCount = 0;

    @Column(name = "meals_skipped_count", nullable = false)
    private int mealsSkippedCount = 0;

    @Column(name = "total_amount_paise", nullable = false)
    private int totalAmountPaise = 0;

    @Column(name = "saved_amount_paise", nullable = false)
    private int savedAmountPaise = 0;

    @Column(nullable = false, length = 20)
    private String status = "OPEN";

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "payment_reference", length = 100)
    private String paymentReference;

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getBillingMonth() { return billingMonth; }
    public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }
    public int getMealsEatenCount() { return mealsEatenCount; }
    public void setMealsEatenCount(int mealsEatenCount) { this.mealsEatenCount = mealsEatenCount; }
    public int getMealsSkippedCount() { return mealsSkippedCount; }
    public void setMealsSkippedCount(int mealsSkippedCount) { this.mealsSkippedCount = mealsSkippedCount; }
    public int getTotalAmountPaise() { return totalAmountPaise; }
    public void setTotalAmountPaise(int totalAmountPaise) { this.totalAmountPaise = totalAmountPaise; }
    public int getSavedAmountPaise() { return savedAmountPaise; }
    public void setSavedAmountPaise(int savedAmountPaise) { this.savedAmountPaise = savedAmountPaise; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getPaidAt() { return paidAt; }
    public void setPaidAt(Instant paidAt) { this.paidAt = paidAt; }
    public String getPaymentReference() { return paymentReference; }
    public void setPaymentReference(String paymentReference) { this.paymentReference = paymentReference; }
}

