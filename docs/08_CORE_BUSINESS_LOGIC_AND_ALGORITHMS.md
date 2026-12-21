# 08 — Core Business Logic and Algorithms

## 1. Concurrency-Safe Slot Reservation

To guarantee zero overbooking when multiple students attempt to reserve the last remaining slot simultaneously, BreakSure uses **PostgreSQL row-level pessimistic locking (`SELECT ... FOR UPDATE`)** combined with a database `CHECK (reserved_count + confirmed_count <= max_capacity)` constraint.

### Algorithm: `placeOrderWithSlotHold(studentId, slotInstanceId, items, idempotencyKey)`
```text
1. Check if an order with `idempotencyKey` already exists -> if so, return existing order (idempotent).
2. BEGIN TRANSACTION:
3.   Lock row: SELECT * FROM slot_instances WHERE id = :slotInstanceId FOR UPDATE
4.   Validate slot.campus_id == student.campus_id (else throw Forbidden)
5.   Validate slot.status == 'OPEN' AND NOW() < slot.order_cutoff_at (else throw SlotClosedException)
6.   Validate (slot.reserved_count + slot.confirmed_count) < slot.max_capacity (else throw SlotFullException)
7.   Validate total quantity of items <= 3 and all items belong to slot.restaurant_id & are available
8.   UPDATE slot_instances SET reserved_count = reserved_count + 1 WHERE id = :slotInstanceId
9.   Create Order (status = PENDING_PAYMENT, hold_expires_at = NOW() + 5 minutes)
10.  Create Payment record (status = INITIATED) + OrderStatusHistory entry
11. COMMIT TRANSACTION
12. Return Order + PaymentSession
```

---

## 2. Payment Webhook & Capacity Settlement

A frontend payment callback **never** confirms an order. Only a verified backend webhook (or authenticated Payment Simulator endpoint) transitions `PENDING_PAYMENT -> CONFIRMED`.

### Algorithm: `handlePaymentCaptured(gatewayOrderId, gatewayPaymentId, webhookEventId)`
```text
1. BEGIN TRANSACTION:
2.   Check if payments.webhook_event_id == :webhookEventId already exists -> if so, COMMIT and return 200 (idempotent).
3.   Lock payment & order & slot_instance FOR UPDATE.
4.   If order.status == 'PENDING_PAYMENT':
       - Set payment.status = 'CAPTURED', gateway_payment_id, webhook_event_id
       - Set order.status = 'CONFIRMED', hold_expires_at = NULL
       - UPDATE slot_instances SET reserved_count = reserved_count - 1, confirmed_count = confirmed_count + 1
       - Generate 32-byte CSPRNG pickup_token -> store SHA-256 hash in pickup_passes (status = 'ACTIVE')
       - Append OrderStatusHistory (PENDING_PAYMENT -> CONFIRMED)
5.   Else if order.status == 'EXPIRED':
       - Edge case: user paid after 5m hold expired!
       - If (slot.reserved_count + slot.confirmed_count < slot.max_capacity) AND NOW() < slot.order_cutoff_at:
           re-acquire 1 confirmed_count and confirm order.
       - Else:
           mark payment for auto-refund and keep order EXPIRED.
6. COMMIT TRANSACTION
```

### Hold Expiry & Payment Failure
- **On `payment.failed` webhook:** Lock order & slot -> if `PENDING_PAYMENT`, set order `PAYMENT_FAILED`, payment `FAILED`, decrement `reserved_count`.
- **Scheduled Job (every 30s):** Query `orders WHERE status = 'PENDING_PAYMENT' AND hold_expires_at < NOW()` -> lock each, set `EXPIRED`, decrement `reserved_count`.

---

## 3. Consolidated Restaurant Preparation Summary

Every student order remains independent in `orders` and `order_items`. The preparation summary is a **read-time SQL aggregation** across `CONFIRMED`, `PREPARING`, and `READY_FOR_DISPATCH` orders for a `slot_instance_id`:

```sql
SELECT
    oi.break_menu_item_id,
    oi.item_name_snapshot AS meal_name,
    SUM(oi.quantity) AS confirmed_quantity
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.slot_instance_id = :slotInstanceId
  AND o.status IN ('CONFIRMED', 'PREPARING', 'READY_FOR_DISPATCH')
GROUP BY oi.break_menu_item_id, oi.item_name_snapshot
ORDER BY confirmed_quantity DESC;
```

---

## 4. Order State Machine Guard

Every status transition passes through a central `OrderStateTransitionValidator`:
- `PENDING_PAYMENT` -> `{CONFIRMED, PAYMENT_FAILED, EXPIRED}`
- `CONFIRMED` -> `{PREPARING, CANCELLED}`
- `PREPARING` -> `{READY_FOR_DISPATCH, CANCELLED}`
- `READY_FOR_DISPATCH` -> `{DISPATCHED, CANCELLED}`
- `DISPATCHED` -> `{READY_FOR_COLLECTION, CANCELLED}`
- `READY_FOR_COLLECTION` -> `{COLLECTED, MISSED_COLLECTION}`
- `CANCELLED` -> `{REFUNDED}`
- Terminal states: `COLLECTED`, `MISSED_COLLECTION`, `PAYMENT_FAILED`, `EXPIRED`, `REFUNDED`.

Any invalid transition throws `InvalidStateTransitionException` (`409 Conflict`).

---

## 5. Atomic One-Time QR Verification

```mermaid
flowchart LR
    A[Receive pickupToken] --> B[Compute SHA-256 tokenHash]
    B --> C[Atomic UPDATE pickup_passes SET status='USED', used_at=NOW WHERE token_hash=:h AND status='ACTIVE']
    C -->|Rows updated == 1| D{Order READY_FOR_COLLECTION & matching pickupPointId?}
    D -->|Yes| E[Update Order -> COLLECTED + History -> Return 200 + Items]
    D -->|No| F[Rollback TX -> Return 409 / 403]
    C -->|Rows updated == 0| G[Lookup pass status -> Return 409 Already Used / Expired / Not Found]
```

Using a conditional atomic `UPDATE ... WHERE status = 'ACTIVE'` guarantees that even if two staff devices scan the same QR code in the same millisecond, **only one** succeeds.

