# 11 — Testing Strategy and Acceptance Criteria

## 1. Testing Pyramid

| Layer | Tools | Scope |
|---|---|---|
| **Unit Tests** | JUnit 5, Mockito | Order state machine transitions, cutoff/grace calculations, capacity math, QR token hashing. |
| **Database & Concurrency Tests** | Spring Boot Test + **Testcontainers (PostgreSQL 16)** | `SELECT ... FOR UPDATE` slot reservation under parallel threads, Flyway migrations, `CHECK` constraints. |
| **API Integration Tests** | MockMvc + Testcontainers | Full HTTP lifecycle, JWT RBAC enforcement, validation errors, webhook HMAC verification. |
| **Frontend Component Tests** | Vitest + React Testing Library (**JavaScript**) | Form validation, `SlotCard` full/open states, `OrderDetailQrPage` polling & cancel button rules. |
| **End-to-End (E2E) Manual/Automated** | Docker Compose + Browser / Playwright JS | Complete Student -> Restaurant -> Pickup Staff -> QR Scan flow. |

---

## 2. Critical Test Cases (Must-Pass)

### TC-01: Concurrent Last-Slot Booking (Zero Overbooking)
- **Setup:** `slot_instance` with `max_capacity = 5`, `confirmed_count = 4`, `reserved_count = 0`.
- **Action:** Launch 10 concurrent threads (`ExecutorService` + `CountDownLatch`) calling `POST /api/v1/student/orders` for different students.
- **Expected:** Exactly **1** request returns `201 Created` (`reserved_count = 1`); **9** requests return `409 Conflict` (`SLOT_FULL`). DB `reserved_count + confirmed_count == 5`.

### TC-02: Hold Expiry Releases Capacity
- **Setup:** Student places order (`PENDING_PAYMENT`, `hold_expires_at = now - 1s`).
- **Action:** Run `HoldExpiryJob`.
- **Expected:** Order transitions to `EXPIRED`; `slot_instance.reserved_count` decrements by 1; slot becomes bookable again.

### TC-03: Payment Webhook Idempotency
- **Setup:** `PENDING_PAYMENT` order with `gateway_order_id = "ord_123"`.
- **Action:** Send identical `payment.captured` webhook (`webhook_event_id = "evt_999"`) twice.
- **Expected:** First call confirms order (`CONFIRMED`), increments `confirmed_count`, decrements `reserved_count`, creates 1 `pickup_pass`. Second call returns `200 OK` with zero state/count changes.

### TC-04: Pre-Cutoff vs Post-Cutoff Student Cancellation
- **Action 1:** Student cancels `CONFIRMED` order when `now < order_cutoff_at`.
  - **Expected:** Order -> `CANCELLED` -> `REFUNDED`; `confirmed_count` decrements by 1; `pickup_pass` -> `REVOKED`.
- **Action 2:** Student attempts to cancel when `now >= order_cutoff_at`.
  - **Expected:** `409 Conflict` (`CUTOFF_PASSED`).

### TC-05: Consolidated Preparation Summary Accuracy
- **Setup:** Slot has 3 `CONFIRMED` orders: Order A (2x Veg Bowl), Order B (1x Veg Bowl, 1x Paneer Wrap), Order C (1x `CANCELLED` Veg Bowl).
- **Expected:** Prep summary returns `Veg Bowl: 3`, `Paneer Wrap: 1` (excludes cancelled Order C).

### TC-06: One-Time QR Scan & Duplicate Rejection
- **Setup:** Order in `READY_FOR_COLLECTION` at Pickup Point 1 with active `pickup_token`.
- **Action 1:** Pickup Staff at Pickup Point 1 scans token.
  - **Expected:** `200 OK`, Order -> `COLLECTED`, Pass -> `USED`.
- **Action 2:** Staff scans the exact same token again (or concurrently).
  - **Expected:** `409 Conflict` (`PASS_ALREADY_USED`).
- **Action 3:** Pickup Staff assigned to Pickup Point 2 scans a valid token belonging to Pickup Point 1.
  - **Expected:** `403 Forbidden` (`WRONG_PICKUP_POINT`).

### TC-07: Grace Period & Missed Collection
- **Setup:** Order in `READY_FOR_COLLECTION` where `window_end_at + grace_period < now`.
- **Action:** Run `MissedCollectionJob`.
- **Expected:** Order -> `MISSED_COLLECTION`; `pickup_pass` -> `EXPIRED`.

