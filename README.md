# Swiggy BreakSure

**Swiggy BreakSure** is a full-stack, campus-specific, capacity-controlled meal reservation, daily kitchen tie-up, and QR handover platform built around predictable college break timetables (10–30 minutes).

Every order is bound to a 5-part **BreakSure Slot Contract**:
> `Campus + Pickup Point + Restaurant + Collection Window + Available Capacity`

---

## Key Features

- **Daily Kitchen Tie-Up & Monthly Pay-As-You-Eat Billing:** Students subscribe to recurring breakfast, lunch, or dinner meals, can **Skip** (`₹0` billed) or **Swap** before the kitchen cutoff, and view itemized monthly bills.
- **Capacity-Controlled Break Slots:** Strict PostgreSQL transactional slot locking prevents overbooking during peak college break rushes.
- **Consolidated Kitchen Preparation Summary:** Partner kitchens receive aggregated dish counts per slot alongside individual order labels for zero-wastage batch prep.
- **10-Second One-Time QR Pickup Pass:** Students collect meals at approved campus pickup counters using single-use encrypted QR tokens scanned by pickup staff.
- **5 Role-Based Portals:** Dedicated dashboards for **Student**, **Restaurant Owner**, **Pickup Staff**, **Campus Admin**, and **Swiggy Operations Admin**.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18 (JavaScript/JSX), Vite, Tailwind CSS, React Router, Axios, `qrcode.react`, `html5-qrcode`, PWA |
| **Backend** | Java 21, Spring Boot 3.3.5 (Modular Monolith), Spring Data JPA, Spring Security (JWT), Flyway, Springdoc OpenAPI |
| **Database** | PostgreSQL 16+ (Local, Docker Compose, or Neon PostgreSQL) |
| **Payments** | Built-in **Payment Simulator** (default) + optional **Razorpay Test Mode** |
| **Deployment** | Docker (`backend/Dockerfile`) on **Render**, Vite SPA (`frontend/vercel.json`) on **Vercel**, **Neon PostgreSQL** |

---

## Project Structure

```text
Carrot/
├── backend/                  # Spring Boot 3.3.5 (Java 21) API & Flyway migrations
│   ├── src/main/java/        # Modular packages: auth, campus, slot, restaurant, order, payment, qr, mealplan, reporting, jobs
│   ├── src/main/resources/   # application.yml & Flyway SQL migrations (V1, V2)
│   ├── Dockerfile            # Multi-stage Java 21 Docker build for Render
│   └── .env.example          # Backend environment variable template
├── frontend/                 # React 18 + Vite + Tailwind CSS PWA
│   ├── src/pages/            # Role-based portals (student, restaurant, pickup, campus-admin, swiggy-admin)
│   ├── vercel.json           # SPA rewrite rules for Vercel
│   └── .env.example          # Frontend environment variable template
├── docs/                     # Architecture, PRD, API spec, schema & setup docs
└── docker-compose.yml        # Local PostgreSQL 16 container
```

---

## Local Development Setup

### Prerequisites
- **Java 21** (JDK) & **Maven 3.9+**
- **Node.js 20+** & **npm**
- **PostgreSQL 16+** (via Docker Compose, local PostgreSQL, or Neon PostgreSQL)

### 1. Database Setup
Choose any one:
- **Docker:** `docker compose up -d postgres`
- **Neon PostgreSQL / Local PostgreSQL:** Copy `backend/.env.example` to `backend/.env` and set your `SPRING_DATASOURCE_URL`, `POSTGRES_USER`, and `POSTGRES_PASSWORD`.

### 2. Run the Backend
```powershell
cd backend
mvn spring-boot:run
```
- API runs at: `http://localhost:8081`
- Swagger UI: `http://localhost:8081/swagger-ui.html`
- Flyway runs migrations automatically and `DevDataSeeder` seeds 4 Indian campuses, 5 kitchens, 25 Indian meals, live slots, and test accounts on first startup.

### 3. Run the Frontend
```powershell
cd frontend
npm install
npm run dev
```
- App runs at: `http://localhost:5173`
- Copy `frontend/.env.example` to `frontend/.env` (defaults to `VITE_API_BASE_URL=http://localhost:8081/api/v1`).

---

## Seeded Test Credentials

**Password for all seeded accounts:** `Password@123`

| Role | Campus / Kitchen | Email |
|---|---|---|
| **Swiggy Admin** | Global Operations | `admin@swiggy.in` |
| **Campus Admin** | IIT Bombay (`IITB2026`) | `campus@iitb.ac.in` |
| **Pickup Staff** | IIT Bombay — Main Gate Counter | `staff@iitb.ac.in` |
| **Restaurant Owner** | FreshBowls Express (IITB) | `owner1@freshbowls.in` |
| **Restaurant Owner** | CampusBites Dakshin Kitchen (IITB) | `owner2@campusbites.in` |
| **Student** | IIT Bombay | `aarav@iitb.ac.in` / `priya@iitb.ac.in` |
| **Campus Admin** | IIT Madras (`IITM2026`) | `campus@iitm.ac.in` |
| **Pickup Staff** | IIT Madras — Gajendra Circle Hub | `staff@iitm.ac.in` |
| **Restaurant Owner** | Madras Tiffin House (IITM) | `owner@madrastiffin.in` |
| **Student** | IIT Madras | `divya@iitm.ac.in` |
| **Campus Admin** | VIT Vellore (`VITV2026`) | `campus@vit.ac.in` |
| **Pickup Staff** | VIT Vellore — TT Food Bay | `staff@vit.ac.in` |
| **Restaurant Owner** | Vellore Spice & Tiffin Co. (VITV) | `owner@vellorespice.in` |
| **Student** | VIT Vellore | `rohan@vitstudent.ac.in` |
| **Campus Admin** | BITS Pilani (`BITS2026`) | `campus@pilani.bits-pilani.ac.in` |
| **Pickup Staff** | BITS Pilani — Rotunda Desk | `staff@pilani.bits-pilani.ac.in` |
| **Restaurant Owner** | Marwari Rasoi Express (BITS) | `owner@marwarirasoi.in` |
| **Student** | BITS Pilani | `ananya@pilani.bits-pilani.ac.in` |

---

## Deployment (Render + Vercel + Neon)

1. **Database (Neon):** Create a PostgreSQL 16 project on [Neon](https://console.neon.tech) and use the **Direct** connection URL (`jdbc:postgresql://<host>/<db>?sslmode=require`, without `-pooler`) for Flyway compatibility.
2. **Backend (Render):** Create a **Web Service** with Root Directory `backend`, Runtime `Docker`, and set `SPRING_DATASOURCE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_SECRET`, `QR_ENCRYPTION_SECRET`, and `BREAKSURE_PAYMENT_MODE=SIMULATOR`.
3. **Frontend (Vercel):** Import the repo with Root Directory `frontend`, Framework `Vite`, and set `VITE_API_BASE_URL=https://<your-render-app>.onrender.com/api/v1` (as a **Config** variable, not Sensitive).

---

## Testing & Build

```powershell
# Backend tests
cd backend
mvn test

# Frontend unit tests & production build
cd frontend
npm test
npm run build
```

---

## Documentation

Full product and technical documentation is available in [`IMPLEMENTATION_README.md`](./IMPLEMENTATION_README.md) and the [`docs/`](./docs/) directory.
