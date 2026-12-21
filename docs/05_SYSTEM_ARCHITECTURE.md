# 05 — System Architecture

## 1. Architectural Style: Modular Monolith

BreakSure uses a **Modular Monolith** backend (single Spring Boot 3.3.x application) paired with a **Single Page Application** frontend (React + JavaScript + Vite) and a single **PostgreSQL 16** database.

Internally, the Spring Boot application is structured into strict domain packages with clear service boundaries so that no module reaches directly into another module's repositories for writes—cross-module interactions go through well-defined service interfaces.

---

## 2. High-Level System Diagram

```mermaid
flowchart LR
    subgraph Client["React.js (JavaScript) SPA"]
        ST[Student Portal]
        RS[Restaurant Dashboard]
        PP[Pickup Point Scanner]
        CA[Campus Admin]
        SA[Swiggy Admin]
    end

    subgraph Backend["Spring Boot 3.3.x Modular Monolith"]
        SEC[Security & JWT Filter]
        AUTH[Auth & Campus Verification]
        CAMP[Campus & Pickup Point]
        REST[Restaurant & Break Menu]
        SLOT[Slot & Capacity Engine]
        ORD[Order & Lifecycle Engine]
        PAY[Payment & Webhook Module]
        QR[QR Pickup Pass Module]
        RPT[Pilot Reporting Module]
        JOBS[Scheduled Jobs: Expiry / Cutoff / Grace]
    end

    DB[(PostgreSQL 16)]
    PG[Razorpay Test / Payment Simulator]

    Client -->|HTTPS REST + JSON + JWT| SEC
    SEC --> AUTH & CAMP & REST & SLOT & ORD & PAY & QR & RPT
    PAY <-->|Create Order / Webhook| PG
    JOBS --> SLOT & ORD & QR
    AUTH & CAMP & REST & SLOT & ORD & PAY & QR & RPT --> DB
```

---

## 3. Backend Package Structure

```text
com.swiggy.breaksure
├── config/                  # SecurityConfig, CorsConfig, OpenApiConfig, SchedulerConfig
├── common/                  # BaseEntity, ApiResponse, GlobalExceptionHandler, CustomExceptions
├── auth/                    # Registration, login, JWT provider, campus verification
├── campus/                  # Campus, PickupPoint, CollectionWindow, PickupStaff assignment
├── restaurant/              # Restaurant onboarding, BreakMenuItem, RestaurantCampusLink
├── slot/                    # SlotInstance generation, capacity locking, cutoff queries
├── order/                   # Order placement, state machine, consolidated prep summary, cancellation
├── payment/                 # PaymentGateway interface, RazorpayGateway, SimulatorGateway, webhook handler
├── qr/                      # PickupPass generation, HMAC/token hashing, atomic QR verification
├── reporting/               # Pilot KPIs, readiness %, collection metrics
└── jobs/                    # @Scheduled: expirePendingHolds, markMissedCollections, generateDailySlots
```

---

## 4. Frontend Structure (JavaScript Only)

The React SPA (`src/`) is organized by role and shared utilities using `.js` and `.jsx` files exclusively:
- `src/api/` — Axios instance + domain API modules (`authApi.js`, `studentApi.js`, `restaurantApi.js`, `pickupApi.js`, `campusAdminApi.js`, `swiggyAdminApi.js`).
- `src/context/` — `AuthContext.jsx` (JWT, user role, verified campus).
- `src/components/` — Reusable UI primitives (`StatusBadge.jsx`, `SlotCard.jsx`, `OrderTimeline.jsx`, `ProtectedRoute.jsx`).
- `src/pages/` — Role-specific views (`student/`, `restaurant/`, `pickup/`, `campus-admin/`, `swiggy-admin/`).

---

## 5. Communication & Scheduled Jobs

1. **Frontend <-> Backend:** Stateless REST/JSON over HTTPS. JWT passed in `Authorization: Bearer <token>`.
2. **Live Updates:** Student Order Tracking, Restaurant Prep Dashboard, and Pickup Point Incoming Queue use lightweight interval polling (e.g., every 10 seconds while screen is active) rather than WebSockets.
3. **Background Jobs (Spring `@Scheduled`):**
   - **Hold Expiry Job (every 30s):** Finds `PENDING_PAYMENT` orders where `hold_expires_at < NOW()`, marks `EXPIRED`, and decrements `slot_instances.reserved_count`.
   - **Missed Collection Job (every 5m):** Finds `READY_FOR_COLLECTION` orders where `slot_instance.window_end_at + grace_period < NOW()`, marks `MISSED_COLLECTION`, and expires their `pickup_passes`.
   - **Daily Slot Generator Job (daily at 00:05 + on-demand API):** Materializes `slot_instances` for active `(campus, pickup_point, restaurant, collection_window)` templates for the next 2 days.

