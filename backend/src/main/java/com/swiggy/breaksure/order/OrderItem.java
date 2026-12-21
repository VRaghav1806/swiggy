package com.swiggy.breaksure.order;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnore
    private Order order;

    @Column(name = "break_menu_item_id", nullable = false)
    private Long breakMenuItemId;

    @Column(name = "item_name_snapshot", nullable = false, length = 120)
    private String itemNameSnapshot;

    @Column(name = "unit_price_paise", nullable = false)
    private int unitPricePaise;

    @Column(nullable = false)
    private int quantity;

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public Long getBreakMenuItemId() { return breakMenuItemId; }
    public void setBreakMenuItemId(Long breakMenuItemId) { this.breakMenuItemId = breakMenuItemId; }
    public String getItemNameSnapshot() { return itemNameSnapshot; }
    public void setItemNameSnapshot(String itemNameSnapshot) { this.itemNameSnapshot = itemNameSnapshot; }
    public int getUnitPricePaise() { return unitPricePaise; }
    public void setUnitPricePaise(int unitPricePaise) { this.unitPricePaise = unitPricePaise; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}

