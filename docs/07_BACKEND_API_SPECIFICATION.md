# 07 — Backend API Specification

All endpoints are prefixed with `/api/v1`. Responses follow a uniform envelope:
```json
{ "success": true, "data": { ... }, "timestamp": "2026-12-21T06:00:00Z" }
```
Errors return RFC-7807 / structured JSON:
```json
{ "success": false, "errorCode": "SLOT_FULL", "message": "No remaining capacity for this window.", "timestamp": "..." }
```

---

## 1. Authentication & Campus Verification

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| `POST` | `/auth/register/student` | Public | Register student with `campusId` + email domain or `accessCode`. Returns JWT. |
| `POST` | `/auth/login` | Public | Email + password login for all roles. Returns JWT + user profile. |
| `GET` | `/auth/me` | Authenticated | Current user profile, role, and campus/restaurant/pickupPoint binding. |
| `GET` | `/campuses/public` | Public | List active campuses (id, name, code, city) for student registration dropdown. |

---

## 2. Student Endpoints (`ROLE_STUDENT`)

| Method | Endpoint | Purpose & Key Validations |
|---|---|---|
| `GET` | `/student/slots?date=YYYY-MM-DD` | List open/full `slot_instances` for student's verified campus, grouped/filtered by window & restaurant, showing `remainingCapacity`. |
| `GET` | `/student/restaurants/{id}/menu` | View available `break_menu_items` for a participating restaurant. |
| `POST` | `/student/orders` | Place order & acquire 5-min slot hold. Body: `{ slotInstanceId, items: [{ menuItemId, quantity }], idempotencyKey }`. Validates `totalItems <= 3`, before cutoff, capacity available. Returns `201` with `order` + `paymentSession`. |
| `GET` | `/student/orders` | List student's orders (paginated, newest first). |
| `GET` | `/student/orders/{orderId}` | Detailed order status, timeline, and `pickupToken` (when `CONFIRMED` or later). |
| `POST` | `/student/orders/{orderId}/cancel` | Cancel `CONFIRMED` order strictly before `order_cutoff_at`. Triggers refund & releases slot capacity. |

---

## 3. Payment Endpoints

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| `POST` | `/payments/simulator/complete` | `STUDENT` (Dev/Demo only) | Simulates gateway payment `CAPTURED` or `FAILED` by invoking internal webhook logic. |
| `POST` | `/payments/webhook/razorpay` | Public (HMAC Verified) | Verifies `X-Razorpay-Signature`, processes `payment.captured` / `payment.failed` idempotently. |

---

## 4. Restaurant Endpoints (`ROLE_RESTAURANT_OWNER`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/restaurant/menu` | List own Break Menu items. |
| `POST` | `/restaurant/menu` | Create Break Menu item (`name`, `description`, `pricePaise`, `isVeg`). |
| `PUT` | `/restaurant/menu/{itemId}` | Update item details, price, or `isAvailable`. |
| `GET` | `/restaurant/slots?date=YYYY-MM-DD` | List restaurant's `slot_instances` with `confirmedCount`, `maxCapacity`, and status. |
| `PATCH` | `/restaurant/slots/{slotId}/capacity` | Update `maxCapacity` (must be `>= confirmedCount + reservedCount` and within pickup point cap) or pause slot. |
| `GET` | `/restaurant/slots/{slotId}/prep-summary` | Returns **Consolidated Preparation Summary** (`[{ menuItemId, itemName, totalQuantity }]`) + list of individual `CONFIRMED`/`PREPARING`/`READY_FOR_DISPATCH` orders. |
| `PATCH` | `/restaurant/orders/{orderId}/status` | Transition single order (`CONFIRMED -> PREPARING -> READY_FOR_DISPATCH -> DISPATCHED` with optional `dispatchReference`). |
| `POST` | `/restaurant/slots/{slotId}/bulk-status` | Bulk transition all eligible orders in a slot (e.g., all `CONFIRMED -> PREPARING`). |

---

## 5. Pickup Point Staff Endpoints (`ROLE_PICKUP_STAFF`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/pickup/orders?date=YYYY-MM-DD&windowId=...` | List incoming/ready/collected orders for staff's assigned `pickup_point_id`. |
| `POST` | `/pickup/orders/{orderId}/arrive` | Mark `DISPATCHED` order as `READY_FOR_COLLECTION` upon arrival at counter. |
| `POST` | `/pickup/verify-qr` | Body: `{ pickupToken }`. Atomically verifies token is `ACTIVE`, belongs to staff's `pickup_point_id`, order is `READY_FOR_COLLECTION`, marks pass `USED` and order `COLLECTED`. Returns `200` with order items & `orderRef`, or `409` if already used. |

---

## 6. Campus Admin Endpoints (`ROLE_CAMPUS_ADMIN`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/campus-admin/overview` | View campus config, pickup points, windows, and today's load per pickup point. |
| `PUT` | `/campus-admin/config` | Update `allowedEmailDomains`, `accessCode`. |
| `POST` | `/campus-admin/pickup-points` | Register new pickup point (`name`, `locationDetails`, `openTime`, `closeTime`, `maxConcurrentOrders`). |
| `POST` | `/campus-admin/windows` | Create recurring `collection_window` (`name`, `startTime`, `endTime`, `defaultCutoffMinutes`, `gracePeriodMinutes`). |
| `POST` | `/campus-admin/pickup-staff` | Create a `PICKUP_STAFF` user bound to a `pickupPointId`. |

---

## 7. Swiggy Admin Endpoints (`ROLE_SWIGGY_ADMIN`)

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/admin/campuses` | Register a new campus and assign/create its `CAMPUS_ADMIN`. |
| `GET` | `/admin/restaurants` | List restaurants (filter by `approvalStatus`). |
| `PATCH` | `/admin/restaurants/{id}/approve` | Approve or suspend restaurant. |
| `POST` | `/admin/restaurant-links` | Link approved restaurant to `(campusId, pickupPointId, defaultSlotCapacity)`. |
| `POST` | `/admin/slots/generate?date=YYYY-MM-DD` | Manually trigger `slot_instances` generation for a date. |
| `POST` | `/admin/orders/{orderId}/service-recovery` | Force-cancel & refund an order post-cutoff due to delay/operational failure. |
| `GET` | `/admin/reports/pilot-metrics?campusId=...&from=...&to=...` | Returns pilot KPIs: total orders, collected %, tie-up meal count & gross revenue, missed/cancelled counts. |
| `GET` | `/admin/reports/kitchen-payouts?month=YYYY-MM` | Returns per-kitchen monthly tie-up meals served, skipped count, and total payout payable. |

---

## 8. Daily Kitchen Tie-Up & Monthly Billing Endpoints (`ROLE_STUDENT` / `ROLE_RESTAURANT_OWNER`)

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| `GET` | `/student/meal-plan/templates` | `STUDENT` | List recurring default kitchen & meal tie-ups per window. |
| `POST` | `/student/meal-plan/templates` | `STUDENT` | Create/update a recurring daily meal template. |
| `PATCH` | `/student/meal-plan/templates/{templateId}?active=bool` | `STUDENT` | Pause or resume a recurring tie-up template. |
| `GET` | `/student/meal-plan/daily?date=YYYY-MM-DD` | `STUDENT` | Get (and auto-materialize) daily meal schedule for date. |
| `POST` | `/student/meal-plan/daily/{entryId}/skip` | `STUDENT` | Skip meal before cutoff (releases slot & bills ₹0). |
| `POST` | `/student/meal-plan/daily/{entryId}/swap` | `STUDENT` | Switch today's dish or partnered kitchen before cutoff. |
| `GET` | `/student/meal-plan/monthly-bill?month=YYYY-MM` | `STUDENT` | Consolidated pay-as-you-eat monthly statement with `windowName`. |
| `POST` | `/student/meal-plan/monthly-bill/settle?month=YYYY-MM` | `STUDENT` | Settle open monthly bill. |
| `GET` | `/restaurant/tieup-stats` | `RESTAURANT_OWNER` | Active daily tie-up subscriber count for the kitchen. |

