# 12 — Implementation Roadmap

This roadmap sequences development into **15 dependency-ordered phases**. Each phase specifies dependencies, exact engineering deliverables, and verification criteria. **Frontend uses JavaScript (`.js`/`.jsx`) only — strictly no TypeScript.**

---

## Phase 1: Project Foundation & Environment Setup
- **Depends on:** None
- **Deliverables:**
  - `docker-compose.yml` (PostgreSQL 16 service, env config).
  - `backend/` Spring Boot 3.3.x (Java 21, Maven `pom.xml` with Web, JPA, Security, Validation, Flyway, PostgreSQL, `jjwt`, `springdoc-openapi`).
  - `frontend/` Vite + React 18 **JavaScript** project (`package.json`, `vite.config.js`, `tailwind.config.js`, `eslint.config.js`).
- **Verification:** `mvn spring-boot:run` starts cleanly; `npm run dev` serves React JS app; PostgreSQL accepts connections.

## Phase 2: Database Schema & Backend Foundation
- **Depends on:** Phase 1
- **Deliverables:**
  - `V1__init_schema.sql` Flyway migration with all 15 tables, `CHECK` constraints, `UNIQUE` constraints, and indexes.
  - `V2__seed_pilot_data.sql` (dev profile seed: 1 Swiggy Admin, 1 Campus, 1 Pickup Point, 2 Windows, 2 Restaurants).
  - `common/` package: `ApiResponse`, `GlobalExceptionHandler`, `ResourceNotFoundException`, `ConflictException`.
- **Verification:** Flyway applies migrations cleanly on fresh PostgreSQL; `/swagger-ui.html` loads.

## Phase 3: Authentication & Role Management
- **Depends on:** Phase 2
- **Deliverables:**
  - `auth/` package: `User`, `Student` entities, `JwtTokenProvider`, `JwtAuthFilter`, `SecurityConfig`, `AuthController` (`/auth/register/student`, `/auth/login`, `/auth/me`).
  - Campus verification logic (allowed email domain OR campus access code).
  - Frontend: `AuthContext.jsx`, `axiosClient.js`, `ProtectedRoute.jsx`, `LoginPage.jsx`, `StudentRegisterPage.jsx`.
- **Verification:** Student registration verifies campus; JWT login works for all 5 roles; unauthorized role access returns `403`.

## Phase 4: Campus & Pickup Point Management
- **Depends on:** Phase 3
- **Deliverables:**
  - `campus/` package: `Campus`, `PickupPoint`, `CollectionWindow`, `PickupStaffProfile` entities, services, `CampusAdminController`.
  - Frontend: `CampusAdminDashboardPage.jsx` (pickup points, windows, staff creation, verification config).
- **Verification:** Campus Admin can create pickup points, collection windows, and assign `PICKUP_STAFF`.

## Phase 5: Restaurant & Break Menu Management
- **Depends on:** Phase 4
- **Deliverables:**
  - `restaurant/` package: `Restaurant`, `BreakMenuItem`, `RestaurantCampusLink` entities, `RestaurantController`, admin approval endpoints.
  - Frontend: `BreakMenuManagePage.jsx` (CRUD + availability toggle).
- **Verification:** Swiggy Admin approves restaurant & links to campus/pickup point; Restaurant Owner creates Break Menu items.

## Phase 6: Collection Window & Capacity Management
- **Depends on:** Phase 5
- **Deliverables:**
  - `slot/` package: `SlotInstance` entity, `SlotGeneratorService` (`@Scheduled` daily + manual trigger), capacity update endpoint (enforcing `maxCapacity >= confirmed + reserved` and pickup point cap).
  - Frontend: `RestaurantDashboardPage.jsx` (view slots, edit capacity, pause slot).
- **Verification:** Daily slots generate for `(campus, pickup_point, restaurant, window, date)`; capacity updates obey constraints.

## Phase 7: Student Ordering & Concurrency-Safe Slot Reservation
- **Depends on:** Phase 6
- **Deliverables:**
  - `order/` package: `Order`, `OrderItem`, `OrderStatusHistory`, `OrderStateTransitionValidator`, `OrderService.placeOrderWithSlotHold` using `SELECT ... FOR UPDATE`, `StudentOrderController`.
  - `jobs/HoldExpiryJob.java` (releases expired `PENDING_PAYMENT` holds every 30s).
  - Frontend: `StudentSlotsPage.jsx`, `RestaurantMenuPage.jsx`, `CheckoutPage.jsx`.
- **Verification:** Testcontainers concurrency test (`TC-01`) passes with 10 threads; expired hold releases slot (`TC-02`).

## Phase 8: Payment Integration & Simulator
- **Depends on:** Phase 7
- **Deliverables:**
  - `payment/` package: `Payment` entity, `PaymentGateway` interface, `SimulatorPaymentGateway`, `RazorpayPaymentGateway` (HMAC verification), `PaymentController` (`/payments/simulator/complete`, `/payments/webhook/razorpay`).
  - Idempotent `handlePaymentCaptured` moving `reserved_count -> confirmed_count` and issuing QR pass.
  - Frontend: Payment Simulator modal & Razorpay checkout hook in `CheckoutPage.jsx`.
- **Verification:** Duplicate webhook test (`TC-03`) is idempotent; failed payment releases hold; success confirms order.

## Phase 9: Restaurant Preparation Dashboard
- **Depends on:** Phase 8
- **Deliverables:**
  - Backend: Consolidated Preparation Summary query (`GROUP BY break_menu_item_id`) + individual orders list + single/bulk `PREPARING` and `READY_FOR_DISPATCH` transitions.
  - Frontend: `SlotPrepSummaryPage.jsx` (summary table + individual order cards).
- **Verification:** Summary quantities match confirmed orders (`TC-05`); cancelled orders are excluded.

## Phase 10: Delivery & Dispatch Status Management
- **Depends on:** Phase 9
- **Deliverables:**
  - Backend: `READY_FOR_DISPATCH -> DISPATCHED` (with `dispatchReference`) on `RestaurantController`; `DISPATCHED -> READY_FOR_COLLECTION` on `PickupController`.
  - Frontend: Dispatch modal in `SlotPrepSummaryPage.jsx`; incoming queue in `PickupQueuePage.jsx`.
- **Verification:** Orders progress cleanly from restaurant dispatch to pickup point arrival.

## Phase 11: QR-Based Collection System
- **Depends on:** Phase 10
- **Deliverables:**
  - `qr/` package: `PickupPass` entity, `SecureRandom` token generator, SHA-256 hashing, atomic `verifyAndCollect` (`UPDATE ... WHERE status = 'ACTIVE'`), `MissedCollectionJob` (grace period).
  - Frontend: `OrderDetailQrPage.jsx` (`qrcode.react`), `QrScannerPage.jsx` (`html5-qrcode` + manual fallback).
- **Verification:** Valid scan marks `COLLECTED` (`TC-06`); second scan returns `409`; wrong pickup point returns `403`; grace expiry marks `MISSED_COLLECTION` (`TC-07`).

## Phase 12: Administration Dashboards & Pilot Metrics
- **Depends on:** Phase 11
- **Deliverables:**
  - `reporting/` package: Pilot KPI aggregation queries (on-time readiness %, collection rate %, median collection time, cancellation/missed rates).
  - Swiggy Admin service-recovery cancellation/refund endpoint.
  - Frontend: `SwiggyAdminDashboardPage.jsx`, `PilotMetricsPage.jsx`.
- **Verification:** Metrics match seeded/test order timestamps; service-recovery refund updates order & payment states.

## Phase 13: Notifications & Live Order Tracking
- **Depends on:** Phase 12
- **Deliverables:**
  - Frontend 10s polling on `OrderDetailQrPage.jsx`, `SlotPrepSummaryPage.jsx`, and `PickupQueuePage.jsx` with visual status badges and toast alerts on state change.
- **Verification:** Status changes by Restaurant/Pickup Staff reflect automatically in Student view within 10s.

## Phase 14: Testing, Bug Fixing & Security Validation
- **Depends on:** Phase 13
- **Deliverables:**
  - Full JUnit 5 + Testcontainers + MockMvc + Vitest suite passing (`TC-01` through `TC-07`).
  - Security audit: verify no sequential ID QR bypass, RBAC cross-tenant isolation, webhook signature check, zero `.ts`/`.tsx` files in `frontend/`.
- **Verification:** `mvn test` and `npm test` pass 100%.

## Phase 15: Deployment & Pilot Readiness
- **Depends on:** Phase 14
- **Deliverables:**
  - Production `Dockerfile` for backend and frontend (Nginx serving Vite JS build + `/api` reverse proxy).
  - Full `docker-compose.prod.yml` and pilot runbook verification.
- **Verification:** Full stack boots via `docker compose up --build` and completes an end-to-end pilot dry run.

