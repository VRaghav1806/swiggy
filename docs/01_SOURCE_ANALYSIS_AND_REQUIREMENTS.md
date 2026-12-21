# 01 — Source Analysis and Requirements

## 1. Purpose

This document analyses `Swiggy_BreakSure_Complete_Proposal.md` in full, translating its business narrative into concrete functional requirements, non-functional requirements, operational constraints, and explicitly documented ambiguities with MVP defaults.

---

## 2. Detailed Interpretation of the Original Proposal

| Proposal Section | Core Requirement Extracted | System Implication |
|---|---|---|
| **1–2. Problem & Executive Summary** | Students have 10–30 min breaks; canteens/gates cause queues and uncertainty. | System must anchor ordering to fixed campus break windows and pre-agreed pickup points. |
| **3. BreakSure Meal Window** | 5-part unit: Campus + Pickup Point + Restaurant + Collection Window + Capacity. | Data model must enforce this exact 5-part link via `slot_instances`. |
| **3C. Break Menu** | Small, curated, quick-prep, clearly priced takeaway items; full menu stays in regular Swiggy. | Restaurants have a dedicated `break_menu_items` catalog separate from any general menu. |
| **3D. Confirmed Preparation List** | Post-cutoff aggregated meal quantities + individual customer orders & labels. | Backend must provide an aggregation query (`GROUP BY menu_item`) alongside individual order rows. |
| **3E. QR-Based Handover** | One-time QR pass per order; scanned at authorised campus point. | Cryptographic one-time `pickup_token` per order; atomic check-and-mark-used endpoint. |
| **4. Student Journey** | Campus verification -> Browse -> Select slot & meal -> Pay individually -> Track -> QR Collect. | Role-based student flow with JWT auth, campus binding, and live status polling. |
| **6. Operating Model** | Cutoff before window; never delay/cancel due to low order count. | Scheduled/triggered cutoff transition; no minimum-order-count threshold. |
| **8. Failure Cases** | Overbooking, late restaurant, missed window, gate access, crowded pickup point, cancellations. | Pessimistic/atomic DB locking, grace period, service-recovery status, pickup-point capacity cap, pre-cutoff cancellation. |
| **10–12. Economics & Pilot** | 1 campus, 2–3 restaurants, 2–3 windows, 4-week pilot; track readiness %, collection time, cost/order. | Swiggy Admin reporting endpoints for pilot KPIs and timestamps at every lifecycle stage. |

---

## 3. Functional Requirements (FR)

- **FR-01 Campus & Pickup Point Management:** System shall support registering campuses, verification rules (allowed email domains / campus invite codes), collection windows, and authorised pickup points with operating hours and max concurrent order capacity.
- **FR-02 Student Verification & Auth:** Students shall register, verify their campus affiliation, and log in using JWT-based authentication.
- **FR-03 Restaurant Onboarding & Break Menu:** Restaurants shall be onboarded/approved by Swiggy Admin, linked to one or more campuses/pickup points, and manage a Break Menu of quick-prep items with fixed prices.
- **FR-04 Slot & Capacity Management:** For each `(campus, pickup_point, restaurant, collection_window, date)`, the system shall maintain `max_capacity`, `reserved_count` (temporary holds), and `confirmed_count` (paid orders), plus an `order_cutoff_at` timestamp.
- **FR-05 Individual Ordering & Slot Hold:** A student shall place an independent order for 1 or more items from a single restaurant in an open slot before cutoff. Checkout shall atomically reserve 1 order slot (with a 5-minute TTL) before payment initiation.
- **FR-06 Payment & Webhook Idempotency:** Payment confirmation shall occur only via verified payment gateway webhook (or authenticated Payment Simulator in dev/demo). Duplicate webhooks shall be idempotent.
- **FR-07 Consolidated Preparation Summary:** After cutoff (and live prior to cutoff as provisional), restaurants shall view an aggregated meal-quantity table and individual order breakdown with packaging labels.
- **FR-08 Dispatch & Arrival Tracking:** Restaurants shall update orders through `PREPARING`, `READY_FOR_DISPATCH`, and `DISPATCHED`. Pickup staff shall mark arriving orders `READY_FOR_COLLECTION`.
- **FR-09 QR Pass & Collection:** Confirmed orders shall generate a unique, non-sequential QR pickup token. Pickup staff shall scan and verify the token to transition the order to `COLLECTED` exactly once.
- **FR-10 Cancellation, Refund & Missed Collection:** Students may cancel before `order_cutoff_at` for an automatic refund and capacity release. Uncollected orders past `window_end + grace_period` shall transition to `MISSED_COLLECTION`.
- **FR-11 Pilot Metrics & Admin Controls:** Swiggy Admin shall view pilot KPIs (% ready on time, cancellation rate, missed collection rate, order volume by slot/restaurant) and manage service-recovery refunds.

---

## 4. Non-Functional Requirements (NFR)

- **NFR-01 Concurrency & Zero Overbooking:** Under concurrent checkout requests for the final remaining slot(s), the database must guarantee `reserved_count + confirmed_count <= max_capacity`.
- **NFR-02 Security:** Passwords hashed with BCrypt; stateless JWT with role claims; QR tokens must be high-entropy random/HMAC tokens (never sequential IDs); payment webhooks verified via HMAC signature.
- **NFR-03 Simplicity & Maintainability:** Single modular Spring Boot monolith + React/JavaScript SPA + PostgreSQL; zero unnecessary distributed infrastructure.
- **NFR-04 Auditability:** Every order state transition and payment event shall be recorded with actor, timestamp, and reason in an audit/history table.
- **NFR-05 Responsiveness:** Mobile-first UI for Students and Pickup Staff (QR scanner); desktop-friendly dashboards for Restaurants, Campus Admins, and Swiggy Admins.

---

## 5. Ambiguities, Operational Gaps & MVP Defaults

The proposal leaves several operational details open. Per engineering discipline, we document each ambiguity, why it matters, our recommended MVP default, and whether Product Owner (PO) confirmation is required.

| ID | Ambiguity in Proposal | Why It Matters | Recommended Interpretation & MVP Default | PO Confirmation Required? |
|---|---|---|---|---|
| **AMB-01** | **Campus verification method:** Proposal mentions "college email, approved campus link or another lightweight verification method." | Determines auth complexity and whether non-`.edu` personal emails are allowed. | **MVP Default:** Support **both** allowed college email domain check (e.g., `@college.edu`) **and** a Campus Invite/Access Code configured by Campus Admin. Store `campus_verified = true/false`. | Recommended (Low risk to default) |
| **AMB-02** | **What counts as "1 slot" of capacity?** Does 1 slot = 1 order (regardless of items) or 1 meal item? | Directly impacts capacity math (`reserved_count`). | **MVP Default:** **1 slot = 1 individual student order** (with a configurable `max_items_per_order`, default `3`, to prevent a single order from consuming a restaurant's kitchen capacity). | **Yes — Critical** |
| **AMB-03** | **Preparation cutoff timing:** Proposal mentions "at the agreed cutoff" without specifying minutes before window start. | Determines when students can no longer order/cancel and when restaurants start cooking. | **MVP Default:** Configurable per slot/restaurant (`cutoff_minutes_before_window`, default **30 minutes** before `window_start`). | Recommended |
| **AMB-04** | **Delivery Partner interface:** Proposal describes delivery riders transporting orders to the pickup point, but does not specify if a rider app is needed. | Building a full rider app doubles MVP scope. | **MVP Default:** No separate Delivery Partner app. Restaurant marks `DISPATCHED` (optionally entering rider name/phone/batch note); Pickup Point Staff marks `READY_FOR_COLLECTION` upon arrival. | **Yes — Scope** |
| **AMB-05** | **Grace period & uncollected food policy:** Proposal says "provide a clear short grace period" and agree on uncollected-food handling in advance. | Determines when QR expires and whether students get a refund if they miss the break. | **MVP Default:** **15-minute grace period** after `window_end`. After grace period, order becomes `MISSED_COLLECTION`, QR is invalidated, and **no automatic refund** is issued (configurable by Swiggy Admin for edge cases). | **Yes — Policy** |
| **AMB-06** | **Student cancellation & refund policy:** Proposal allows cancellation "before the restaurant's preparation cutoff, subject to a transparent policy." | Impacts payment refund logic and slot capacity release. | **MVP Default:** **100% refund** and immediate slot capacity release if cancelled strictly before `order_cutoff_at`. **No self-service cancellation** after cutoff (only Swiggy Admin can force-cancel/refund for service recovery). | Recommended |
| **AMB-07** | **Pickup point congestion cap:** Proposal warns "limit the number of orders assigned to that point at one time." | If 3 restaurants each have 30 slots at 1:00 PM, 90 students hit one counter. | **MVP Default:** `pickup_points` has `max_concurrent_orders` per window. Sum of restaurant `max_capacity` values assigned to that pickup point & window cannot exceed `pickup_point.max_concurrent_orders`. | Recommended |
| **AMB-08** | **Payment Gateway vs Simulation:** Proposal assumes existing Swiggy payments. Standalone MVP needs a payment mechanism. | Real Razorpay requires merchant KYC; prototype needs reliable local testing. | **MVP Default:** Implement a clean `PaymentGateway` abstraction supporting **Razorpay Test Mode** (when keys are provided) and a **Built-in Payment Simulator** (default for local/demo) that simulates success, failure, and webhook callbacks. | No (Technical default) |
| **AMB-09** | **Late restaurant / service recovery:** Proposal suggests "fee credit or refund under the pilot terms." | Needs a concrete state/action in admin tools. | **MVP Default:** Swiggy Admin can mark a delayed/failed order as `CANCELLED` -> `REFUNDED` with reason `SERVICE_RECOVERY_DELAY` and record a manual compensation note. | Recommended |
| **AMB-10** | **Multiple items from multiple restaurants in one cart:** Proposal focuses on "select a meal, choose a slot, pay individually." | Multi-restaurant cart complicates slot atomicity and QR handover. | **MVP Default:** **Single-restaurant per BreakSure order.** One order = one slot = one restaurant = one QR pickup pass. | No (Aligns with proposal) |

