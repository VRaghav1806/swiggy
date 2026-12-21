package com.swiggy.breaksure.order;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "order_status_history")
public class OrderStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false)
    private Long orderId;

    @Column(name = "from_status", length = 30)
    private String fromStatus;

    @Column(name = "to_status", nullable = false, length = 30)
    private String toStatus;

    @Column(name = "changed_by_user_id")
    private Long changedByUserId;

    @Column
    private String note;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private Instant changedAt = Instant.now();

    public OrderStatusHistory() {}

    public OrderStatusHistory(Long orderId, OrderStatus from, OrderStatus to, Long userId, String note) {
        this.orderId = orderId;
        this.fromStatus = from != null ? from.name() : null;
        this.toStatus = to.name();
        this.changedByUserId = userId;
        this.note = note;
    }

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public String getFromStatus() { return fromStatus; }
    public String getToStatus() { return toStatus; }
    public Long getChangedByUserId() { return changedByUserId; }
    public String getNote() { return note; }
    public Instant getChangedAt() { return changedAt; }
}

