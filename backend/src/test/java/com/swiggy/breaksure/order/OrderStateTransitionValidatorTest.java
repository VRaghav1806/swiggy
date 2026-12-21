package com.swiggy.breaksure.order;

import com.swiggy.breaksure.common.BreakSureException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OrderStateTransitionValidatorTest {

    private final OrderStateTransitionValidator validator = new OrderStateTransitionValidator();

    @Test
    void allowsValidLifecycleTransitions() {
        assertDoesNotThrow(() -> validator.validate(OrderStatus.PENDING_PAYMENT, OrderStatus.CONFIRMED));
        assertDoesNotThrow(() -> validator.validate(OrderStatus.CONFIRMED, OrderStatus.PREPARING));
        assertDoesNotThrow(() -> validator.validate(OrderStatus.PREPARING, OrderStatus.READY_FOR_DISPATCH));
        assertDoesNotThrow(() -> validator.validate(OrderStatus.READY_FOR_DISPATCH, OrderStatus.DISPATCHED));
        assertDoesNotThrow(() -> validator.validate(OrderStatus.DISPATCHED, OrderStatus.READY_FOR_COLLECTION));
        assertDoesNotThrow(() -> validator.validate(OrderStatus.READY_FOR_COLLECTION, OrderStatus.COLLECTED));
    }

    @Test
    void rejectsInvalidTransitions() {
        assertThrows(BreakSureException.class,
                () -> validator.validate(OrderStatus.COLLECTED, OrderStatus.CANCELLED));
        assertThrows(BreakSureException.class,
                () -> validator.validate(OrderStatus.PENDING_PAYMENT, OrderStatus.COLLECTED));
    }
}

