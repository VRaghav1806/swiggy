# 04 — Tech Stack and Technical Decisions

## 1. Selection Philosophy

BreakSure is a pilot-focused, high-reliability operational product. Every technology choice is evaluated against:
1. **Simplicity & Development Speed:** Minimal boilerplate, rapid prototyping, single deployable backend.
2. **Data Integrity & Concurrency Safety:** Strict ACID transactions for slot capacity and one-time QR collection.
3. **Debuggability & Maintainability:** Standard, widely understood tools with zero distributed-systems overhead.
4. **Strict Language Constraint:** Frontend uses **JavaScript (ES2022+, JSX)** exclusively — **strictly NO TypeScript** (`.ts`, `.tsx`, or `tsconfig.json` are forbidden).

---

## 2. Final Selected Technology Stack

### 2.1 Frontend (Strictly JavaScript Only)
| Technology | Version | Purpose & Justification |
|---|---|---|
| **React.js** | `18.3.x` | Component-based UI for role-specific portals (Student, Restaurant, Pickup Staff, Campus Admin, Swiggy Admin). |
| **JavaScript (ES2022+ / JSX)** | ES2022+ | Explicit project requirement: strictly JavaScript (`.js`, `.jsx`) with no TypeScript compilation step, keeping setup and iteration fast. |
| **Vite** | `5.4.x` | Fast dev server, HMR, and production bundling (`@vitejs/plugin-react`). |
| **Tailwind CSS** | `3.4.x` | Utility-first styling for mobile-first student/scanner views and clean admin tables. |
| **React Router** | `6.26.x` | Client-side routing with role-based route guards (`ProtectedRoute.jsx`). |
| **Axios** | `1.7.x` | HTTP client with request/response interceptors for JWT attachment and uniform error handling. |
| **qrcode.react** | `4.0.x` | Lightweight client-side SVG/Canvas QR code rendering for the Student Pickup Pass. |
| **html5-qrcode** | `2.3.x` | Browser-based camera QR scanner for Pickup Point Staff on mobile/tablet/laptop. |
| **Lucide React** | `0.44x` | Clean, lightweight icon set. |
| **ESLint (JS)** | `9.x` | Static linting for JavaScript and React hooks (`eslint-plugin-react`, `eslint-plugin-react-hooks`). |

### 2.2 Backend (Java Modular Monolith)
| Technology | Version | Purpose & Justification |
|---|---|---|
| **Java** | `21 LTS` | Modern LTS with records, pattern matching, and strong performance. |
| **Spring Boot** | `3.3.x` | Rapid, production-grade REST API framework with embedded Tomcat. |
| **Spring Web** | `3.3.x` | REST controllers, JSON serialization (Jackson), global exception handling (`@RestControllerAdvice`). |
| **Spring Data JPA (Hibernate)** | `3.3.x` | Clean repository abstraction + native/JPQL queries for `SELECT ... FOR UPDATE` and aggregations. |
| **Spring Security** | `6.3.x` | Stateless JWT authentication, BCrypt password hashing, `@PreAuthorize` RBAC. |
| **Bean Validation** | Jakarta 3.0 | Declarative request DTO validation (`@NotNull`, `@Min`, `@Email`, etc.). |
| **jjwt (io.jsonwebtoken)** | `0.12.x` | Compact, standard JWT creation and verification. |
| **springdoc-openapi-starter-webmvc-ui** | `2.6.x` | Auto-generated OpenAPI 3.0 / Swagger UI at `/swagger-ui.html`. |
| **Razorpay Java SDK** | `1.4.x` | Optional Razorpay Test Mode integration behind a `PaymentGateway` interface (paired with a built-in Payment Simulator). |
| **Maven** | `3.9.x` | Dependency management and build lifecycle. |

### 2.3 Database & Migrations
| Technology | Version | Purpose & Justification |
|---|---|---|
| **PostgreSQL** | `16.x` | ACID-compliant relational DB supporting row-level pessimistic locking (`FOR UPDATE`), partial/unique indexes, and `CHECK` constraints. |
| **Flyway** | `10.x` | Version-controlled, repeatable SQL schema migrations (`V1__...sql`). |

### 2.4 Infrastructure & Tooling
| Technology | Version | Purpose & Justification |
|---|---|---|
| **Docker & Docker Compose** | Latest | Consistent local PostgreSQL, backend, and frontend containers. |
| **Testcontainers (PostgreSQL)** | `1.20.x` | Real PostgreSQL integration and concurrency tests in CI/local. |
| **Vitest + React Testing Library** | `2.x` | Fast unit/component testing for JavaScript React components. |

---

## 3. Explicitly Excluded Technologies (and Why)

| Excluded Technology | Reason for Exclusion |
|---|---|
| **TypeScript** | Explicitly prohibited by project directive; frontend uses JavaScript (`.js`/`.jsx`) only. |
| **Microservices** | Unnecessary network, deployment, and distributed-transaction complexity for a single-campus/pilot monolith. |
| **Kafka / RabbitMQ** | No async event-bus needed; scheduled Spring `@Scheduled` jobs (hold expiry, cutoff, missed-collection) and synchronous DB transactions are simpler and more reliable. |
| **Redis** | Slot holds and capacities live in PostgreSQL with transactional integrity; adding Redis introduces cache-invalidation risks. |
| **WebSockets** | Simple 5–10 second polling on active order/dashboard views is sufficient, firewall-friendly, and trivial to debug. |
| **Kubernetes** | Overkill for MVP; Docker Compose on a single VM/cloud instance is sufficient. |
| **AI / ML / Spring AI** | Explicitly out of scope for MVP per proposal; demand forecasting is a post-pilot enhancement. |

