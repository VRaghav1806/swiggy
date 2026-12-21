# 00 — Project Overview: Swiggy BreakSure

## 1. Executive Summary

**Swiggy BreakSure** is a campus-specific, capacity-controlled meal reservation and handover system designed around fixed college break timetables. Rather than operating as a conventional on-demand food delivery marketplace, BreakSure turns a predictable college break (such as a 10–30 minute morning, lunch, or evening break) into a **bookable meal collection window**.

Students browse a curated **Break Menu** from participating nearby restaurants, select a **Campus Collection Window** and an **Authorised Campus Pickup Point**, and pay **individually** before the preparation cutoff. Each participating restaurant sets a hard **per-slot order capacity**. Once that capacity is reached, no further BreakSure orders are accepted for that restaurant in that window. After the cutoff, the restaurant receives a **Consolidated Preparation Summary** alongside individual order labels, prepares the meals, and dispatches them to the single authorised campus pickup point. Students collect their individually sealed meals using a **one-time QR Pickup Pass**.

---

## 2. Business Objective

College students face a structural mismatch with conventional food delivery:
1. **Short, rigid breaks (10–30 minutes):** Travelling to a canteen or waiting at a college gate consumes most of the break.
2. **Uncertain availability:** Popular meals sell out or preparation has not started when the student arrives.
3. **Campus access friction:** External delivery riders are frequently restricted to a gate or designated perimeter, forcing ad-hoc coordination.
4. **Unpredictable ETAs:** Conventional delivery times do not align with class bells—early food gets cold; late food means missing class.
5. **Budget constraints:** Students need clearly priced, filling meals without relying on unsustainable coupon subsidies.

BreakSure solves this by coordinating four disconnected elements:
- **College Timetable** (fixed collection windows)
- **Restaurant Preparation Capacity** (hard per-slot order limits + cutoff)
- **Authorised Campus Handover** (single approved pickup point)
- **Individual Student Ordering** (independent orders, payments, and QR passes)

---

## 3. Core Product Unit: The BreakSure Slot Contract

BreakSure is **not** a group-ordering app, a delivery-batching algorithm, or a discount marketplace. Its central mechanism is the **BreakSure Slot Contract**, defined by five linked attributes:

`Campus + Pickup Point + Restaurant + Collection Window + Available Capacity`

Every BreakSure order is bound to a specific dated `SlotInstance` representing that 5-tuple on a given date.

### Key Non-Negotiable Principles
1. **Individual Independence:** Every student places and pays for their own order. There is **no compulsory group cart**, **no minimum group size**, and **no peer coordination**.
2. **Never Delay Confirmed Orders:** Once the preparation cutoff is reached, all confirmed orders are fulfilled regardless of how few students booked that slot.
3. **Capacity-Backed Promise:** Orders are accepted strictly within the restaurant's pre-agreed capacity for that slot. Overbooking is prevented at the database level.
4. **Existing Infrastructure First:** No smart lockers, no new delivery fleet, no dark stores, and no AI/ML dependencies in the MVP.

---

## 4. Scope & System Boundaries

### 4.1 In-Scope for MVP (Version 1)
- **Student Module:** Lightweight campus verification (college email domain or campus code), BreakSure restaurant & Break Menu discovery, live slot capacity display, individual checkout & payment (Razorpay Test Mode + built-in Payment Simulator), order status tracking, one-time QR pickup pass, pre-cutoff cancellation & refund.
- **Restaurant Module:** Restaurant onboarding/approval, Break Menu management (curated quick-prep items), per-window capacity configuration, live confirmed order dashboard, Consolidated Preparation Summary (`Meal -> Confirmed Quantity`), individual order labels, preparation & dispatch status updates.
- **Campus Administration Module:** Campus registration, email-domain/verification-code rules, authorised pickup point registration & operating hours, campus collection window schedule configuration, operational monitoring.
- **Pickup Point Module:** View incoming/expected orders per window, check-in arriving orders (`READY_FOR_COLLECTION`), camera/manual QR scanning, atomic one-time collection verification, duplicate pickup rejection, missed-collection marking after grace period.
- **Swiggy Administration Module:** Cross-campus oversight, restaurant approval, operational slot & capacity monitoring, cancellation/refund & service-recovery handling, pilot metrics & unit-economics reporting.

### 4.2 Explicitly Out-of-Scope for MVP
- AI/ML demand forecasting or automated slot capacity recommendations (Future Phase).
- Dedicated Delivery Partner mobile application (MVP tracks dispatch/arrival via Restaurant & Pickup Point staff + Swiggy Admin).
- Smart lockers or IoT pickup hardware.
- Group carts, split payments, or campus leaderboards/streaks.
- Custom student wallets, blockchain tokens, or dynamic post-checkout pricing.
- Multi-restaurant single-rider milk-run routing (MVP uses independent restaurant-to-pickup-point dispatches).

---

## 5. High-Level Architecture & Stack Summary

- **Frontend:** React.js (JavaScript ES2022+, JSX — **strictly no TypeScript**), Vite, Tailwind CSS, React Router, `qrcode.react`, `html5-qrcode`.
- **Backend:** Java 21, Spring Boot 3.3.x (Modular Monolith), Spring Web, Spring Data JPA, Spring Security (JWT), Bean Validation, `springdoc-openapi`.
- **Database:** PostgreSQL 16 with Flyway migrations, relational constraints, and concurrency-safe slot reservation.
- **Deployment:** Docker & Docker Compose for local development and single-host pilot deployment.

---

## 6. Document Navigation

See [IMPLEMENTATION_README.md](../IMPLEMENTATION_README.md) for the complete documentation index and recommended reading order.

