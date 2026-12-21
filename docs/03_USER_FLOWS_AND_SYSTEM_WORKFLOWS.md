# 03 — User Flows and System Workflows

## 1. Complete Order Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : Student places order (Slot Hold acquired, 5m TTL)
    PENDING_PAYMENT --> CONFIRMED : Payment verified (Webhook / Simulator)
    PENDING_PAYMENT --> PAYMENT_FAILED : Payment declined / failed (Hold released)
    PENDING_PAYMENT --> EXPIRED : 5m Hold TTL elapsed (Hold released)

    CONFIRMED --> CANCELLED : Student cancels before cutoff OR Admin service recovery
    CONFIRMED --> PREPARING : Restaurant starts prep
    PREPARING --> READY_FOR_DISPATCH : Restaurant packs & labels order
    READY_FOR_DISPATCH --> DISPATCHED : Handed to delivery partner
    DISPATCHED --> READY_FOR_COLLECTION : Arrives at Pickup Point (Staff check-in)

    READY_FOR_COLLECTION --> COLLECTED : QR scanned & verified (One-time handover)
    READY_FOR_COLLECTION --> MISSED_COLLECTION : Grace period elapsed without pickup

    PREPARING --> CANCELLED : Admin service recovery (rare)
    DISPATCHED --> CANCELLED : Admin service recovery (lost/delayed)
    CANCELLED --> REFUNDED : Refund processed
```

---

## 2. End-to-End Student Ordering & Collection Flow

```mermaid
sequenceDiagram
    actor S as Student
    participant FE as React JS Frontend
    participant API as Spring Boot Backend
    participant DB as PostgreSQL
    participant PG as Payment Gateway / Simulator

    S->>FE: Select Restaurant, Break Menu items & Collection Window
    FE->>API: POST /api/v1/orders (slotInstanceId, items, idempotencyKey)
    API->>DB: BEGIN TX -> SELECT slot_instance FOR UPDATE
    alt Capacity Available & Before Cutoff
        API->>DB: Increment reserved_count, Insert Order (PENDING_PAYMENT, expires_at = +5m)
        API->>DB: COMMIT TX
        API-->>FE: 201 Created (orderId, paymentSession)
        FE->>PG: Complete Payment
        PG-->>API: POST /api/v1/payments/webhook (HMAC verified)
        API->>DB: BEGIN TX -> Verify Payment, Move reserved_count -> confirmed_count, Order=CONFIRMED, Create QR PickupPass
        API->>DB: COMMIT TX
        FE->>API: Poll GET /api/v1/orders/{id}
        API-->>FE: Order CONFIRMED + QR Token
    else Slot Full or Past Cutoff
        API->>DB: ROLLBACK
        API-->>FE: 409 Conflict (Slot full / cutoff passed)
    end
```

---

## 3. Restaurant Preparation & Dispatch Workflow

1. **Before Cutoff:** Restaurant sees incoming `CONFIRMED` count on the dashboard for each `slot_instance` (marked *Provisional* until cutoff).
2. **At Cutoff (`order_cutoff_at`):** Slot closes to new orders. Restaurant clicks into the `slot_instance` and views:
   - **Consolidated Preparation Summary:** e.g. `Veg Rice Bowl: 8`, `Paneer Wrap: 6`, `Chicken Roll: 5`.
   - **Individual Order Cards/Table:** Order Ref (`BS-1042`), Student Name, Items, Packaging Label.
3. **Preparation:** Restaurant marks orders (individually or "Start Preparing All" for the slot) as `PREPARING`.
4. **Packing:** Each meal is sealed and labelled with its `Order Ref` (`BS-1042`). Restaurant marks `READY_FOR_DISPATCH`.
5. **Dispatch:** Delivery partner (or internal campus vendor) picks up the batch. Restaurant marks `DISPATCHED` and optionally enters rider/batch reference.

---

## 4. Pickup Point QR Handover Workflow

```mermaid
flowchart TD
    A[Delivery arrives at Pickup Point] --> B[Pickup Staff selects Restaurant & Window]
    B --> C[Staff marks orders READY_FOR_COLLECTION]
    C --> D[Student arrives during break & shows QR Pass]
    D --> E[Staff scans QR via camera or enters backup code + token]
    E --> F{Backend Validates Token}
    F -->|Token ACTIVE & Order READY_FOR_COLLECTION| G[Atomic update: Pass=USED, Order=COLLECTED]
    G --> H[Show Green Confirmation + Order Ref + Items]
    F -->|Token already USED| I[Reject: Already Collected at timestamp]
    F -->|Order CANCELLED / EXPIRED / MISSED| J[Reject: Invalid Order State]
    F -->|Wrong Pickup Point| K[Reject: Order belongs to another Pickup Point]
```

---

## 5. Campus Admin & Swiggy Admin Workflows

### Campus Admin Setup Flow
1. Log in as `CAMPUS_ADMIN`.
2. Verify/update campus allowed email domains and access code.
3. Register authorised **Pickup Points** (name, location description, operating hours, max concurrent orders).
4. Create recurring **Collection Windows** (name, start time, end time, default cutoff minutes).
5. Create `PICKUP_STAFF` accounts and assign them to pickup points.

### Swiggy Admin Onboarding & Operations Flow
1. Onboard/approve a **Campus** and assign a `CAMPUS_ADMIN`.
2. Approve a **Restaurant**, link it to a Campus & Pickup Point, and enable its BreakSure participation.
3. Generate/publish daily `slot_instances` (automated daily job + manual trigger in admin UI).
4. Monitor live slots; if a restaurant is delayed or fails to deliver, trigger **Service Recovery** (cancel & refund affected orders).
5. Review **Pilot Metrics Dashboard** (on-time readiness %, collection rate, cancellations, missed collections).

