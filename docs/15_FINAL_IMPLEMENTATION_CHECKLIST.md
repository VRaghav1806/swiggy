# 15 — Final Implementation Checklist

Use this checklist to track build progress across all phases.

## Foundation & Database
- [ ] Docker Compose with PostgreSQL 16 configured and running
- [ ] Spring Boot 3.3.x (Java 21) project initialized with Maven dependencies
- [ ] React 18 + Vite + Tailwind CSS (**JavaScript only, zero TypeScript**) initialized
- [ ] Flyway `V1__init_schema.sql` applied with all 15 tables, FKs, indexes, and `CHECK` constraints
- [ ] `V2__seed_pilot_data.sql` verified in `dev` profile

## Security & Auth
- [ ] BCrypt password hashing + stateless JWT (`JwtTokenProvider`, `JwtAuthFilter`)
- [ ] Student registration with campus email-domain / access-code verification
- [ ] RBAC `@PreAuthorize` + resource ownership checks across all 5 roles
- [ ] `LoginPage.jsx` & `StudentRegisterPage.jsx` working

## Campus, Restaurant & Slot Config
- [ ] Campus Admin: Pickup Points, Collection Windows, Pickup Staff CRUD + UI
- [ ] Swiggy Admin: Campus creation, Restaurant approval, Restaurant-Campus linking + UI
- [ ] Restaurant: Break Menu CRUD + availability toggle (`BreakMenuManagePage.jsx`)
- [ ] `SlotGeneratorService` + Restaurant capacity editor (`RestaurantDashboardPage.jsx`)

## Ordering, Concurrency & Payment
- [ ] `placeOrderWithSlotHold` with `SELECT ... FOR UPDATE` and `idempotency_key`
- [ ] `HoldExpiryJob` releasing expired `PENDING_PAYMENT` holds
- [ ] `PaymentGateway` interface + `SimulatorPaymentGateway` + `RazorpayPaymentGateway` (HMAC verified)
- [ ] Idempotent webhook handling (`webhook_event_id` unique check)
- [ ] Pre-cutoff student cancellation & refund flow
- [ ] Student UI: `StudentSlotsPage.jsx`, `RestaurantMenuPage.jsx`, `CheckoutPage.jsx`, `StudentOrdersPage.jsx`

## Prep, Dispatch & QR Collection
- [ ] Consolidated Preparation Summary query + individual order labels (`SlotPrepSummaryPage.jsx`)
- [ ] Single & bulk status transitions (`PREPARING` -> `READY_FOR_DISPATCH` -> `DISPATCHED`)
- [ ] Pickup Staff incoming queue & `READY_FOR_COLLECTION` check-in (`PickupQueuePage.jsx`)
- [ ] CSPRNG `pickup_token` + SHA-256 `pickup_passes` + atomic one-time `verify-qr`
- [ ] Student QR display (`OrderDetailQrPage.jsx` with `qrcode.react`) & Staff scanner (`QrScannerPage.jsx` with `html5-qrcode`)
- [ ] `MissedCollectionJob` after grace period

## Admin, Testing & Pilot Readiness
- [ ] Swiggy Admin Service Recovery refund + Pilot Metrics (`PilotMetricsPage.jsx`)
- [ ] Unit tests + Testcontainers concurrency tests (`TC-01`–`TC-07`) passing
- [ ] Frontend Vitest component tests passing
- [ ] Verified zero `.ts`/`.tsx` files in `frontend/`
- [ ] Production `docker-compose.prod.yml` dry run passed

