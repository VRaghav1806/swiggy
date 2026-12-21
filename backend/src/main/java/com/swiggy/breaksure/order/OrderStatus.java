package com.swiggy.breaksure.order;

public enum OrderStatus {
    PENDING_PAYMENT,
    PAYMENT_FAILED,
    EXPIRED,
    CONFIRMED,
    PREPARING,
    READY_FOR_DISPATCH,
    DISPATCHED,
    READY_FOR_COLLECTION,
    COLLECTED,
    CANCELLED,
    MISSED_COLLECTION,
    REFUNDED
}

