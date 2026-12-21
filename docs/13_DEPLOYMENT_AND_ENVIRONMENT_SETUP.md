# 13 — Deployment and Environment Setup

## 1. Prerequisites
- **Java:** JDK 21 (Eclipse Temurin or Oracle JDK 21)
- **Maven:** 3.9+ (or `./mvnw` wrapper)
- **Node.js:** 20 LTS + `npm` 10+ (for React **JavaScript** + Vite frontend)
- **Docker & Docker Compose:** v2+
- **PostgreSQL:** 16 (via Docker Compose or local install)

---

## 2. Environment Variables

Create `.env` (never committed to Git):

```env
# Database
POSTGRES_DB=breaksure
POSTGRES_USER=breaksure_user
POSTGRES_PASSWORD=change_me_strong_password
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/breaksure

# Security
JWT_SECRET=replace-with-at-least-32-byte-random-base64-secret-key
JWT_EXPIRATION_MS=86400000

# Payment (SIMULATOR or RAZORPAY)
BREAKSURE_PAYMENT_MODE=SIMULATOR
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Operational Defaults
BREAKSURE_HOLD_TTL_MINUTES=5
BREAKSURE_MAX_ITEMS_PER_ORDER=3

# Frontend (Vite)
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

---

## 3. Local Development Setup

1. **Start PostgreSQL:**
   ```bash
   docker compose up -d postgres
   ```
2. **Run Backend (Spring Boot + Flyway):**
   ```bash
   cd backend
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```
   - Flyway automatically runs `V1__init_schema.sql` and `V2__seed_pilot_data.sql`.
   - Swagger UI available at `http://localhost:8080/swagger-ui.html`.
3. **Run Frontend (React + Vite + JavaScript):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - App available at `http://localhost:5173`.

---

## 4. Production / Pilot Docker Deployment

For a single-host pilot deployment:
- **Backend Container:** Multi-stage Maven build -> `eclipse-temurin:21-jre-alpine` running `app.jar` on port `8080`.
- **Frontend Container:** Node 20 build (`npm run build`) -> `nginx:alpine` serving static JS bundle and reverse-proxying `/api/` to `backend:8080`.
- **Database Container:** `postgres:16-alpine` with named volume `pgdata` for persistent storage and automated daily `pg_dump` backups.
- **HTTPS:** Terminate TLS at host Nginx/Caddy (required for browser camera access in `html5-qrcode` on mobile devices).

