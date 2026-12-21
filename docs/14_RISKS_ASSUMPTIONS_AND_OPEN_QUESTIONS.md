# 14 — Risks, Assumptions, and Open Questions

## 1. Key Technical & Operational Risks

| Risk | Severity | Mitigation in Design |
|---|---|---|
| **Overbooking during rush-hour checkout** | High | PostgreSQL `SELECT ... FOR UPDATE` + `CHECK (reserved_count + confirmed_count <= max_capacity)`. |
| **Unpaid holds blocking capacity** | Medium | 5-minute `hold_expires_at` + 30-second `HoldExpiryJob` to release abandoned carts. |
| **Duplicate QR pickup / screenshot sharing** | High | Cryptographic 32-byte token + atomic `UPDATE ... WHERE status = 'ACTIVE'` rejects 2nd scan with `409`. |
| **Browser camera permission issues for QR scan** | Medium | Serve frontend over HTTPS (required by `getUserMedia`) + provide manual token/backup input fallback. |
| **Restaurant delay causing missed break** | High | Track `DISPATCHED` vs `window_start_at`; Swiggy Admin service-recovery refund tool + pilot SLA monitoring. |
| **Pickup point congestion** | Medium | `pickup_points.max_concurrent_orders` caps total restaurant capacities assigned to a single counter per window. |

---

## 2. Core Assumptions (MVP)

1. **Single-restaurant per order:** A student orders from one restaurant per BreakSure checkout.
2. **1 Slot = 1 Order:** Capacity tracks orders (up to 3 items per order) rather than individual dish counts.
3. **No Delivery Partner App in MVP:** Restaurants mark `DISPATCHED`; Pickup Staff mark `READY_FOR_COLLECTION`.
4. **Independent restaurant-to-campus trips:** Each restaurant batch is delivered independently to the campus pickup point (no multi-restaurant milk-run routing in MVP).
5. **Payment Simulator default for local/demo:** Real Razorpay integration uses Test Mode keys when supplied.
6. **JavaScript-only Frontend:** Strictly `.js` / `.jsx` files; no TypeScript.

---

## 3. Open Questions Requiring Product Owner Confirmation

1. **Capacity Unit (`AMB-02`):** Confirm whether `max_capacity` is per-order (with `max_items_per_order = 3`) or per-meal-item.
2. **Missed Collection Refund Policy (`AMB-05`):** Confirm whether a student who fails to collect within the 15-minute grace period receives zero refund (recommended) or a partial credit.
3. **Delivery Partner Tracking (`AMB-04`):** Confirm whether MVP can rely on Restaurant `DISPATCHED` + Pickup Staff `READY_FOR_COLLECTION` without a dedicated rider UI.
4. **Campus Verification Strictness (`AMB-01`):** Confirm if both email-domain matching and shared campus access codes are acceptable for the pilot.

