# 10 — Security, Payment, and Privacy

## 1. Authentication & Role-Based Access Control (RBAC)

- **Password Storage:** BCrypt (`BCryptPasswordEncoder` with strength 10+).
- **Session Model:** Stateless JWT signed with HMAC-SHA256 (`HS256`, 256-bit secret from `JWT_SECRET` env var), 24-hour expiry for MVP.
- **Claims:** `sub` (userId), `email`, `role` (`STUDENT`, `RESTAURANT_OWNER`, `CAMPUS_ADMIN`, `PICKUP_STAFF`, `SWIGGY_ADMIN`).
- **Endpoint Enforcement:**
  - Spring Security `@PreAuthorize("hasRole('STUDENT')")` etc. on every controller/method.
  - **Resource Ownership Checks:**
    - A `STUDENT` can only view slots for their verified `campus_id` and only view/cancel their own `orders`.
    - A `RESTAURANT_OWNER` can only view/modify their own `break_menu_items`, `slot_instances`, and `orders`.
    - A `PICKUP_STAFF` can only view/check-in/verify QR for orders belonging to their assigned `pickup_point_id`.

---

## 2. Campus Verification Security

- Students must be verified (`campus_verified = true`) before placing orders.
- **Domain Verification:** Email domain (case-insensitive) must match one of `campuses.allowed_email_domains`.
- **Access Code Verification:** If using a personal email, student must provide `campuses.access_code` (stored/compared cleanly; Campus Admin can rotate the code anytime).

---

## 3. Payment Security & Webhook Integrity

1. **Never Trust Client Payment Success:** Frontend redirects or simulator clicks do not mark orders `CONFIRMED` directly in the DB via an unverified client flag.
2. **Razorpay Webhook Verification:**
   - Endpoint `/api/v1/payments/webhook/razorpay` reads the raw request body and verifies `X-Razorpay-Signature` using `HMAC-SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)` in constant time (`MessageDigest.isEqual`).
   - Invalid signatures return `401 Unauthorized`.
3. **Payment Simulator Guard:**
   - `/api/v1/payments/simulator/complete` is enabled **only** when `breaksure.payment.mode=SIMULATOR` (dev/demo). Disabled in real-gateway production mode.
4. **Idempotency:**
   - Order creation uses client `idempotency_key` (`UNIQUE` constraint).
   - Webhook processing uses `webhook_event_id` (`UNIQUE` constraint) to prevent double confirmation or double capacity updates.

---

## 4. QR Pickup Pass Security

- **No Predictable IDs:** Sequential `orders.id` or `order_ref` (`BS-0042`) is **never** accepted as a standalone QR credential.
- **Token Generation:** On order confirmation, backend generates a 32-byte cryptographically random token (`SecureRandom` -> Base64URL).
- **Storage:** Database stores `SHA-256(pickup_token)` in `pickup_passes.token_hash` (indexed, unique) and an AES-encrypted copy (or token reference) for returning to the authenticated student owner.
- **One-Time Use:** Atomic `UPDATE pickup_passes SET status = 'USED' WHERE token_hash = :hash AND status = 'ACTIVE'` prevents replay/duplicate pickups.
- **Revocation:** Cancelling an order or marking `MISSED_COLLECTION` immediately updates `pickup_passes.status` to `REVOKED` or `EXPIRED`.

---

## 5. Data Privacy & Auditability

- **Data Minimization:** Student records store only name, email, phone, and `campus_id`—no hostel room numbers, timetables, or unnecessary personal data.
- **PII Protection:** Restaurant dashboards show student first name/display name and `order_ref` only (no student email or phone exposed to pickup staff).
- **Audit Trail:** `order_status_history` records every state change (`from_status`, `to_status`, `changed_by_user_id`, `note`, `changed_at`).

