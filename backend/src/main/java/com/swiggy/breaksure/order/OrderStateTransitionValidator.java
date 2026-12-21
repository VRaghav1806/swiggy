package com.swiggy.breaksure.order;

import com.swiggy.breaksure.common.BreakSureException;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Set;

@Component
public class OrderStateTransitionValidator {

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED = Map.ofEntries(
            Map.entry(OrderStatus.PENDING_PAYMENT, Set.of(OrderStatus.CONFIRMED, OrderStatus.PAYMENT_FAILED, OrderStatus.EXPIRED)),
            Map.entry(OrderStatus.CONFIRMED, Set.of(OrderStatus.PREPARING, OrderStatus.CANCELLED)),
            Map.entry(OrderStatus.PREPARING, Set.of(OrderStatus.READY_FOR_DISPATCH, OrderStatus.CANCELLED)),
            Map.entry(OrderStatus.READY_FOR_DISPATCH, Set.of(OrderStatus.DISPATCHED, OrderStatus.CANCELLED)),
            Map.entry(OrderStatus.DISPATCHED, Set.of(OrderStatus.READY_FOR_COLLECTION, OrderStatus.CANCELLED)),
            Map.entry(OrderStatus.READY_FOR_COLLECTION, Set.of(OrderStatus.COLLECTED, OrderStatus.MISSED_COLLECTION)),
            Map.entry(OrderStatus.CANCELLED, Set.of(OrderStatus.REFUNDED))
    );

    public void validate(OrderStatus from, OrderStatus to) {
        Set<OrderStatus> targets = ALLOWED.getOrDefault(from, Set.of());
        if (!targets.contains(to)) {
            throw BreakSureException.conflict("INVALID_STATE_TRANSITION",
                    "Cannot transition order from " + from + " to " + to);
        }
    }
}

