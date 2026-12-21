# 02 — Product Requirements Document (PRD)

## 1. User Roles & Personas

| Role | Code | Description | Primary Goal |
|---|---|---|---|
| **Student** | `STUDENT` | Verified college student on an eligible campus. | Reserve a break meal quickly, pay individually, collect via QR without queuing. |
| **Restaurant Partner** | `RESTAURANT_OWNER` | Participating restaurant near or inside the campus. | Manage Break Menu, set slot capacity, view confirmed prep summary, dispatch on time. |
| **Campus Administrator** | `CAMPUS_ADMIN` | College representative managing campus access & schedule. | Configure approved pickup points, break windows, and monitor campus handover load. |
| **Pickup Point Staff** | `PICKUP_STAFF` | Attendant at the authorised campus counter/gate point. | Receive dispatched batches, mark orders ready, scan student QR passes, prevent duplicates. |
| **Swiggy Administrator** | `SWIGGY_ADMIN` | Swiggy operations & pilot manager. | Onboard campuses/restaurants, monitor live operations, handle refunds, evaluate pilot KPIs. |

---

## 2. Module-by-Module Requirements

### 2.1 Student Module
- **Campus Verification:** Student registers with name, email, password, phone, and selects a campus. Verification succeeds if email matches campus allowed domains OR student enters a valid campus access code.
- **Campus-Specific Discovery:** Only shows restaurants, Break Menus, pickup points, and collection windows active for the student's verified campus.
- **Collection Window & Capacity Display:** Shows upcoming open windows for today (and optionally tomorrow) with remaining slot count (e.g., `12 slots left`), cutoff countdown, and pickup point location. Full slots (`remaining == 0`) are clearly marked `Full` and disabled.
- **Individual Ordering & Checkout:** Student adds 1..N items (up to `max_items_per_order`, default 3) from **one** restaurant for **one** slot. Checkout displays itemised total, pickup point, collection window, and cancellation cutoff.
- **Slot Hold & Payment:** Submitting checkout creates a `PENDING_PAYMENT` order and holds 1 slot for 5 minutes. Student completes payment (Payment Simulator or Razorpay Test).
- **Order Tracking & QR Pass:** Once `CONFIRMED`, student sees live order status (`CONFIRMED` -> `PREPARING` -> `READY_FOR_DISPATCH` -> `DISPATCHED` -> `READY_FOR_COLLECTION` -> `COLLECTED`) and a QR Pickup Pass (plus human-readable backup code like `BS-4821` for display/cross-check, though verification requires the secure token).
- **Order History & Cancellation:** Student views past/active orders and can cancel any `CONFIRMED` order **before** `order_cutoff_at` for an automatic full refund.

### 2.2 Restaurant Module
- **Onboarding & Approval:** Restaurant registers profile (name, address, FSSAI/contact info); Swiggy Admin approves and links it to a Campus & Pickup Point.
- **Break Menu Management:** Create, edit, toggle availability (`is_available`), and price Break Menu items (e.g., Veg Rice Bowl ₹99, Paneer Wrap ₹119).
- **Window & Capacity Configuration:** Restaurant configures its `max_capacity` per `(campus, pickup_point, collection_window)` within the pickup point's overall limit. Can pause a future slot if needed.
- **Confirmed Preparation Summary:** After cutoff (and live before cutoff as "Provisional"), restaurant sees a consolidated table grouping confirmed orders by menu item (`Meal | Confirmed Quantity`) for a given `slot_instance`.
- **Individual Order List & Labels:** View every individual confirmed order (`Order Ref`, `Student Name`, `Items`, `Notes`, `Status`) so each meal is packed and labelled separately.
- **Preparation & Dispatch Updates:** Restaurant transitions orders (individually or in bulk for a slot) through `PREPARING` -> `READY_FOR_DISPATCH` -> `DISPATCHED` (with optional rider/batch reference).

### 2.3 Campus Administration Module
- **Campus Profile & Verification Config:** Manage campus name, city, allowed email domains (e.g., `iitb.ac.in`), and campus access code.
- **Pickup Point Management:** Register authorised pickup points (e.g., `Main Gate Security Counter`, `Central Canteen Window 2`), operating hours, and `max_concurrent_orders` per window.
- **Collection Window Configuration:** Define recurring campus break windows (e.g., `Morning Break 10:30–10:50`, `Lunch Break 12:45–13:15`, `Evening Break 16:30–16:50`) and default cutoff lead time.
- **Staff Assignment:** Create/assign `PICKUP_STAFF` accounts to specific pickup points.
- **Operational Monitoring:** Read-only dashboard showing daily order volume per pickup point and window to monitor crowd/congestion levels.

### 2.4 Pickup Point Module
- **Assigned Incoming Orders:** View orders expected for the current/upcoming collection window at the staff member's assigned pickup point, grouped by restaurant or searchable by Order Ref.
- **Order Check-In (`READY_FOR_COLLECTION`):** When a restaurant batch arrives at the pickup point, staff marks the arriving orders (individually or by restaurant batch) as `READY_FOR_COLLECTION`.
- **QR Scanning & Verification:** Staff uses device camera (`html5-qrcode`) or manual token/fallback input to verify a student's QR pass.
- **One-Time Collection Confirmation:** Validating an active QR pass atomically marks the pass `USED` and the order `COLLECTED`, displaying the exact order reference and items to hand over.
- **Duplicate & Invalid Scan Prevention:** Re-scanning a `USED` QR returns `409 Conflict` ("Already collected at HH:MM"); scanning a `CANCELLED` or `EXPIRED` pass returns a clear rejection reason.
- **Missed Collection Handling:** After `window_end + grace_period`, staff (or scheduled job) marks remaining uncollected orders as `MISSED_COLLECTION`.

### 2.5 Swiggy Administration Module
- **Campus & Restaurant Governance:** Create/approve campuses, approve/suspend restaurants, link restaurants to campuses and pickup points.
- **Slot & Operational Monitoring:** View all active `slot_instances`, capacity utilisation, and delayed orders across campuses.
- **Cancellation & Service Recovery:** Issue admin cancellations/refunds for delayed or failed orders, even after cutoff.
- **Pilot Metrics & Reports:** View key pilot metrics:
  - Total orders, collected orders, missed collections, cancellations.
  - **On-time readiness rate:** % of orders reaching `READY_FOR_COLLECTION` before `window_start` (or within window).
  - **Median collection wait/handover time** (from `READY_FOR_COLLECTION` to `COLLECTED`).
  - Restaurant preparation accuracy / delay incidents.

---

## 3. MVP Feature Classification

| Feature | Classification | Notes |
|---|---|---|
| Individual student ordering, slot hold, payment simulator / Razorpay test | **Core MVP** | Essential end-to-end flow |
| Concurrency-safe slot capacity (`SELECT FOR UPDATE` / atomic update) | **Core MVP** | Prevents overbooking |
| Consolidated Preparation Summary + individual labels | **Core MVP** | Core restaurant value |
| One-time QR generation & camera/manual scan verification | **Core MVP** | Core handover mechanism |
| Pre-cutoff student cancellation & auto-refund | **Core MVP** | Timetable flexibility |
| Grace-period `MISSED_COLLECTION` & admin service-recovery refund | **Core MVP** | Operational safety |
| In-app polling notifications / status badges | **Core MVP** | Keeps UI simple (no WebSockets/SMS) |
| Email / Push / SMS external notifications | **Optional Improvement** | Can plug into notification service later |
| Delivery Partner dedicated mobile view | **Optional Improvement** | MVP uses Restaurant + Pickup Staff |
| AI demand forecasting for slot capacity | **Future Enhancement** | Explicitly deferred post-pilot |
| Multi-campus cluster analytics & automated payouts | **Future Enhancement** | Post-pilot scale phase |

---

## 4. High-Level Acceptance Criteria

1. A student cannot view or order from a campus they are not verified for.
2. Two simultaneous students booking the last remaining slot result in **exactly one** `CONFIRMED` order and **one** rejection (`409 Conflict` — Slot Full).
3. A failed or abandoned payment never leaves a permanently consumed slot; capacity is released on failure or 5-minute hold expiry.
4. A restaurant's Consolidated Preparation Summary equals the exact sum of items across all `CONFIRMED` orders in that `slot_instance`.
5. Scanning a valid QR pass transitions the order to `COLLECTED` and returns the item list; scanning the exact same QR pass a second time is rejected with an "Already Collected" error.
6. All frontend interfaces are built strictly in **JavaScript (React + Vite + Tailwind CSS)** with zero TypeScript.

