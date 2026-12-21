# 15 — Final Implementation Checklist

Use this checklist to track build progress across all phases.

## Foundation & Database
- [x] Docker Compose with PostgreSQL 16 configured
- [x] Spring Boot 3.3.5 (Java 21) project initialized with Maven dependencies
- [x] React 18 + Vite + Tailwind CSS (**JavaScript only, zero TypeScript**) + PWA (`manifest.webmanifest`, `sw.js`)
- [x] Flyway `V1__init_schema.sql` & `V2__meal_plans_and_monthly_billing.sql` implemented
- [x] `DevDataSeeder.java` seeds campus, kitchens, windows, templates, and pilot orders

## Security & Auth
- [x] BCrypt password hashing + stateless JWT (`JwtTokenProvider`, `JwtAuthFilter`)
- [x] Student registration with campus email-domain / access-code verification
- [x] RBAC `@PreAuthorize` + resource ownership checks across all 5 roles
- [x] `LoginPage.jsx` & `StudentRegisterPage.jsx` implemented

## Daily Meal Tie-Up, Ordering & Monthly Billing
- [x] Recurring `MealPlanTemplate`, daily `skip` (₹0), daily `swap`, and `MonthlyBill` statement
- [x] `placeOrderWithSlotHold` with `SELECT ... FOR UPDATE` and `idempotency_key`
- [x] `HoldExpiryJob` releasing expired `PENDING_PAYMENT` holds
- [x] `Simulator` & `Razorpay` webhook payment settlement
- [x] Student PWA UI (`DailyMealPlanPage.jsx`, `MonthlyBillPage.jsx`, `StudentSlotsPage.jsx`, `OrderDetailQrPage.jsx`)

## Prep, Dispatch, QR & Admin
- [x] Consolidated Preparation Summary + individual order labels (`SlotPrepSummaryPage.jsx`)
- [x] Pickup Staff queue & atomic one-time `verify-qr` (`QrScannerPage.jsx`)
- [x] Swiggy Admin Service Recovery, Pilot Metrics & Kitchen Payouts (`PilotMetricsPage.jsx`)
- [x] `mvn test` (5/5) and `vitest run` + `vite build` passing with zero `.ts`/`.tsx` files

