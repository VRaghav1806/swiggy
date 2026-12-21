# Swiggy BreakSure — Implementation Blueprint & Project Guide

> **Status:** Implemented Full-Stack MVP (Spring Boot 3.3.5 Backend + React JavaScript 3D PWA Frontend + Daily Kitchen Tie-Up & Monthly Billing).

## 1. Overall Understanding of BreakSure

**Swiggy BreakSure** is a campus-specific, capacity-controlled meal reservation and handover system built around predictable college break timetables (10–30 minutes). Rather than acting as a group-ordering cart or a discount marketplace, BreakSure binds every order to a 5-part **BreakSure Slot Contract**:

`Campus + Pickup Point + Restaurant + Collection Window + Available Capacity`

Students order and pay individually before a preparation cutoff, restaurants receive a **Consolidated Preparation Summary** alongside individual order labels, meals are delivered to a single college-approved pickup point, and students collect them via a **one-time QR Pickup Pass**.

---

## 2. Final Selected Technology Stack

- **Frontend:** React 18, **JavaScript (ES2022+, JSX — strictly NO TypeScript)**, Vite, Tailwind CSS, React Router, Axios, `qrcode.react`, `html5-qrcode`.
- **Backend:** Java 21, Spring Boot 3.3.x (Modular Monolith), Spring Web, Spring Data JPA, Spring Security (JWT), Bean Validation, `springdoc-openapi`.
- **Database:** PostgreSQL 16 + Flyway migrations.
- **Payments:** `PaymentGateway` abstraction with built-in **Payment Simulator** (default for dev/demo) and **Razorpay Test Mode** (HMAC-verified webhooks).
- **Infrastructure:** Docker & Docker Compose.

---

## 3. Complete Documentation Index (Recommended Reading Order)

1. [00_PROJECT_OVERVIEW.md](file:///d:/swiggy_campus/docs/00_PROJECT_OVERVIEW.md) — Business objective, scope, system boundaries.
2. [01_SOURCE_ANALYSIS_AND_REQUIREMENTS.md](file:///d:/swiggy_campus/docs/01_SOURCE_ANALYSIS_AND_REQUIREMENTS.md) — Proposal analysis, FR/NFRs, ambiguities & MVP defaults.
3. [02_PRODUCT_REQUIREMENTS_DOCUMENT.md](file:///d:/swiggy_campus/docs/02_PRODUCT_REQUIREMENTS_DOCUMENT.md) — Roles, module specs, MVP classification, acceptance criteria.
4. [03_USER_FLOWS_AND_SYSTEM_WORKFLOWS.md](file:///d:/swiggy_campus/docs/03_USER_FLOWS_AND_SYSTEM_WORKFLOWS.md) — Order lifecycle state machine & sequence diagrams.
5. [04_TECH_STACK_AND_TECHNICAL_DECISIONS.md](file:///d:/swiggy_campus/docs/04_TECH_STACK_AND_TECHNICAL_DECISIONS.md) — Stack justification & excluded technologies.
6. [05_SYSTEM_ARCHITECTURE.md](file:///d:/swiggy_campus/docs/05_SYSTEM_ARCHITECTURE.md) — Modular monolith package boundaries & scheduled jobs.
7. [06_DATABASE_DESIGN_AND_SCHEMA.md](file:///d:/swiggy_campus/docs/06_DATABASE_DESIGN_AND_SCHEMA.md) — 15-table PostgreSQL schema, constraints, indexes, ER diagram.
8. [07_BACKEND_API_SPECIFICATION.md](file:///d:/swiggy_campus/docs/07_BACKEND_API_SPECIFICATION.md) — Role-wise REST API contracts.
9. [08_CORE_BUSINESS_LOGIC_AND_ALGORITHMS.md](file:///d:/swiggy_campus/docs/08_CORE_BUSINESS_LOGIC_AND_ALGORITHMS.md) — Slot locking, payment idempotency, prep aggregation, QR verification.
10. [09_FRONTEND_PAGES_AND_UI_IMPLEMENTATION.md](file:///d:/swiggy_campus/docs/09_FRONTEND_PAGES_AND_UI_IMPLEMENTATION.md) — JavaScript React pages, components, and UI states.
11. [10_SECURITY_PAYMENT_AND_PRIVACY.md](file:///d:/swiggy_campus/docs/10_SECURITY_PAYMENT_AND_PRIVACY.md) — JWT RBAC, webhook HMAC, CSPRNG QR tokens, audit trail.
12. [11_TESTING_STRATEGY_AND_ACCEPTANCE_CRITERIA.md](file:///d:/swiggy_campus/docs/11_TESTING_STRATEGY_AND_ACCEPTANCE_CRITERIA.md) — Testcontainers concurrency tests & acceptance test cases.
13. [12_IMPLEMENTATION_ROADMAP.md](file:///d:/swiggy_campus/docs/12_IMPLEMENTATION_ROADMAP.md) — 15-phase dependency-ordered execution plan.
14. [13_DEPLOYMENT_AND_ENVIRONMENT_SETUP.md](file:///d:/swiggy_campus/docs/13_DEPLOYMENT_AND_ENVIRONMENT_SETUP.md) — Local setup, env vars, Docker production setup.
15. [14_RISKS_ASSUMPTIONS_AND_OPEN_QUESTIONS.md](file:///d:/swiggy_campus/docs/14_RISKS_ASSUMPTIONS_AND_OPEN_QUESTIONS.md) — Risks, assumptions, and open PO questions.
16. [15_FINAL_IMPLEMENTATION_CHECKLIST.md](file:///d:/swiggy_campus/docs/15_FINAL_IMPLEMENTATION_CHECKLIST.md) — Trackable build checklist.

---

## 4. Recommended Starting Point for Development

Begin with **Phase 1 & Phase 2** in [12_IMPLEMENTATION_ROADMAP.md](file:///d:/swiggy_campus/docs/12_IMPLEMENTATION_ROADMAP.md):
1. Spin up PostgreSQL 16 via `docker-compose.yml`.
2. Initialize the Spring Boot 3.3.x (Java 21) backend and apply `V1__init_schema.sql` via Flyway.
3. Initialize the Vite + React 18 **JavaScript** (`.jsx`/`.js`) + Tailwind CSS frontend.

