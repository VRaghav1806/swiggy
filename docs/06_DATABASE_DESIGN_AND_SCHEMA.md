# 06 — Database Design and Schema

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| STUDENTS : "has profile"
    USERS ||--o| RESTAURANTS : "owns"
    USERS ||--o| PICKUP_STAFF_PROFILES : "assigned as"
    CAMPUSES ||--o{ STUDENTS : "enrolls"
    CAMPUSES ||--o{ PICKUP_POINTS : "has"
    CAMPUSES ||--o{ COLLECTION_WINDOWS : "defines"
    PICKUP_POINTS ||--o{ PICKUP_STAFF_PROFILES : "staffed by"
    CAMPUSES ||--o{ RESTAURANT_CAMPUS_LINKS : "partners"
    RESTAURANTS ||--o{ RESTAURANT_CAMPUS_LINKS : "serves"
    PICKUP_POINTS ||--o{ RESTAURANT_CAMPUS_LINKS : "receives from"
    RESTAURANTS ||--o{ BREAK_MENU_ITEMS : "offers"
    COLLECTION_WINDOWS ||--o{ SLOT_INSTANCES : "materializes"
    RESTAURANTS ||--o{ SLOT_INSTANCES : "allocates capacity"
    PICKUP_POINTS ||--o{ SLOT_INSTANCES : "receives at"
    SLOT_INSTANCES ||--o{ ORDERS : "books"
    STUDENTS ||--o{ ORDERS : "places"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    BREAK_MENU_ITEMS ||--o{ ORDER_ITEMS : "referenced in"
    ORDERS ||--o| PAYMENTS : "paid via"
    ORDERS ||--o| PICKUP_PASSES : "issued"
    ORDERS ||--o{ ORDER_STATUS_HISTORY : "audits"
```

---

## 2. Table Definitions

### 2.1 `users`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `email` | `VARCHAR(150)` | `UNIQUE, NOT NULL` | |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | BCrypt |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | |
| `phone` | `VARCHAR(20)` | `NOT NULL` | |
| `role` | `VARCHAR(30)` | `NOT NULL` | `STUDENT`, `RESTAURANT_OWNER`, `CAMPUS_ADMIN`, `PICKUP_STAFF`, `SWIGGY_ADMIN` |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.2 `campuses`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `name` | `VARCHAR(150)` | `NOT NULL` | e.g., "IIT Bombay" |
| `code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | Short code e.g., `IITB` |
| `city` | `VARCHAR(80)` | `NOT NULL` | |
| `allowed_email_domains` | `TEXT` | `NULL` | Comma-separated e.g., `iitb.ac.in` |
| `access_code` | `VARCHAR(30)` | `NULL` | Optional invite code |
| `admin_user_id` | `BIGINT` | `FK -> users(id)` | Campus Admin |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |

### 2.3 `students`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `user_id` | `BIGINT` | `UNIQUE, NOT NULL, FK -> users(id)` | |
| `campus_id` | `BIGINT` | `NOT NULL, FK -> campuses(id)` | |
| `verification_method` | `VARCHAR(30)` | `NOT NULL` | `EMAIL_DOMAIN` or `ACCESS_CODE` |
| `campus_verified` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | |
| `verified_at` | `TIMESTAMPTZ` | `NULL` | |

### 2.4 `pickup_points`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `campus_id` | `BIGINT` | `NOT NULL, FK -> campuses(id)` | |
| `name` | `VARCHAR(120)` | `NOT NULL` | e.g., "Main Gate Counter" |
| `location_details` | `VARCHAR(255)` | `NOT NULL` | Handover instructions |
| `open_time` | `TIME` | `NOT NULL` | |
| `close_time` | `TIME` | `NOT NULL` | |
| `max_concurrent_orders` | `INT` | `NOT NULL CHECK (max_concurrent_orders > 0)` | Congestion cap per window |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |

### 2.5 `pickup_staff_profiles`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `user_id` | `BIGINT` | `UNIQUE, NOT NULL, FK -> users(id)` | |
| `pickup_point_id` | `BIGINT` | `NOT NULL, FK -> pickup_points(id)` | |

### 2.6 `collection_windows`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `campus_id` | `BIGINT` | `NOT NULL, FK -> campuses(id)` | |
| `name` | `VARCHAR(80)` | `NOT NULL` | e.g., "Lunch Break" |
| `start_time` | `TIME` | `NOT NULL` | e.g., `12:45:00` |
| `end_time` | `TIME` | `NOT NULL` | e.g., `13:10:00` |
| `default_cutoff_minutes` | `INT` | `NOT NULL DEFAULT 30` | Minutes before `start_time` |
| `grace_period_minutes` | `INT` | `NOT NULL DEFAULT 15` | Minutes after `end_time` |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |

### 2.7 `restaurants`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `owner_user_id` | `BIGINT` | `UNIQUE, NOT NULL, FK -> users(id)` | |
| `name` | `VARCHAR(150)` | `NOT NULL` | |
| `address` | `VARCHAR(255)` | `NOT NULL` | |
| `fssai_number` | `VARCHAR(30)` | `NULL` | |
| `approval_status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'PENDING'` | `PENDING`, `APPROVED`, `SUSPENDED` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.8 `restaurant_campus_links`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `restaurant_id` | `BIGINT` | `NOT NULL, FK -> restaurants(id)` | |
| `campus_id` | `BIGINT` | `NOT NULL, FK -> campuses(id)` | |
| `pickup_point_id` | `BIGINT` | `NOT NULL, FK -> pickup_points(id)` | |
| `default_slot_capacity` | `INT` | `NOT NULL CHECK (default_slot_capacity > 0)` | |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |
| `UNIQUE` | | `(restaurant_id, campus_id, pickup_point_id)` | |

### 2.9 `break_menu_items`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `restaurant_id` | `BIGINT` | `NOT NULL, FK -> restaurants(id)` | |
| `name` | `VARCHAR(120)` | `NOT NULL` | e.g., "Paneer Wrap" |
| `description` | `VARCHAR(255)` | `NULL` | |
| `price_paise` | `INT` | `NOT NULL CHECK (price_paise > 0)` | Stored in paise (₹99 = 9900) |
| `is_veg` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |
| `is_available` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | |

### 2.10 `slot_instances`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `campus_id` | `BIGINT` | `NOT NULL, FK -> campuses(id)` | |
| `pickup_point_id` | `BIGINT` | `NOT NULL, FK -> pickup_points(id)` | |
| `restaurant_id` | `BIGINT` | `NOT NULL, FK -> restaurants(id)` | |
| `collection_window_id` | `BIGINT` | `NOT NULL, FK -> collection_windows(id)` | |
| `slot_date` | `DATE` | `NOT NULL` | |
| `window_start_at` | `TIMESTAMPTZ` | `NOT NULL` | |
| `window_end_at` | `TIMESTAMPTZ` | `NOT NULL` | |
| `order_cutoff_at` | `TIMESTAMPTZ` | `NOT NULL` | |
| `max_capacity` | `INT` | `NOT NULL CHECK (max_capacity >= 0)` | |
| `reserved_count` | `INT` | `NOT NULL DEFAULT 0 CHECK (reserved_count >= 0)` | Temporary unpaid holds |
| `confirmed_count` | `INT` | `NOT NULL DEFAULT 0 CHECK (confirmed_count >= 0)` | Paid orders |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'OPEN'` | `OPEN`, `CUTOFF_REACHED`, `PAUSED`, `COMPLETED` |
| `CHECK` | | `(reserved_count + confirmed_count <= max_capacity)` | **Hard DB overbooking guard** |
| `UNIQUE` | | `(restaurant_id, pickup_point_id, collection_window_id, slot_date)` | |

### 2.11 `orders`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `order_ref` | `VARCHAR(20)` | `UNIQUE, NOT NULL` | Human-readable e.g., `BS-20261221-0042` |
| `idempotency_key` | `VARCHAR(64)` | `UNIQUE, NOT NULL` | Client-generated UUID |
| `student_id` | `BIGINT` | `NOT NULL, FK -> students(id)` | |
| `slot_instance_id` | `BIGINT` | `NOT NULL, FK -> slot_instances(id)` | |
| `restaurant_id` | `BIGINT` | `NOT NULL, FK -> restaurants(id)` | |
| `pickup_point_id` | `BIGINT` | `NOT NULL, FK -> pickup_points(id)` | |
| `total_amount_paise` | `INT` | `NOT NULL CHECK (total_amount_paise > 0)` | |
| `status` | `VARCHAR(30)` | `NOT NULL` | Lifecycle enum |
| `hold_expires_at` | `TIMESTAMPTZ` | `NULL` | For `PENDING_PAYMENT` |
| `dispatch_reference` | `VARCHAR(100)` | `NULL` | Rider/batch note |
| `cancellation_reason` | `VARCHAR(255)` | `NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.12 `order_items`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `order_id` | `BIGINT` | `NOT NULL, FK -> orders(id)` | |
| `break_menu_item_id` | `BIGINT` | `NOT NULL, FK -> break_menu_items(id)` | |
| `item_name_snapshot` | `VARCHAR(120)` | `NOT NULL` | Preserves name at order time |
| `unit_price_paise` | `INT` | `NOT NULL` | Preserves price at order time |
| `quantity` | `INT` | `NOT NULL CHECK (quantity > 0)` | |

### 2.13 `payments`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `order_id` | `BIGINT` | `UNIQUE, NOT NULL, FK -> orders(id)` | |
| `gateway` | `VARCHAR(20)` | `NOT NULL` | `RAZORPAY` or `SIMULATOR` |
| `gateway_order_id` | `VARCHAR(100)` | `UNIQUE, NOT NULL` | |
| `gateway_payment_id` | `VARCHAR(100)` | `UNIQUE, NULL` | |
| `amount_paise` | `INT` | `NOT NULL` | |
| `status` | `VARCHAR(20)` | `NOT NULL` | `INITIATED`, `CAPTURED`, `FAILED`, `REFUNDED` |
| `webhook_event_id` | `VARCHAR(100)` | `UNIQUE, NULL` | Idempotency key for webhooks |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.14 `pickup_passes`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `order_id` | `BIGINT` | `UNIQUE, NOT NULL, FK -> orders(id)` | |
| `token_hash` | `VARCHAR(64)` | `UNIQUE, NOT NULL` | SHA-256 of opaque `pickup_token` |
| `raw_token_encrypted` | `VARCHAR(255)` | `NOT NULL` | Encrypted/retrievable for student QR display |
| `status` | `VARCHAR(20)` | `NOT NULL` | `ACTIVE`, `USED`, `REVOKED`, `EXPIRED` |
| `used_at` | `TIMESTAMPTZ` | `NULL` | |
| `verified_by_staff_id` | `BIGINT` | `NULL, FK -> users(id)` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.15 `order_status_history`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PK` | |
| `order_id` | `BIGINT` | `NOT NULL, FK -> orders(id)` | |
| `from_status` | `VARCHAR(30)` | `NULL` | |
| `to_status` | `VARCHAR(30)` | `NOT NULL` | |
| `changed_by_user_id` | `BIGINT` | `NULL, FK -> users(id)` | NULL for system jobs |
| `note` | `VARCHAR(255)` | `NULL` | |
| `changed_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

---

## 3. Critical Indexes

- `idx_slot_instances_lookup` on `slot_instances(campus_id, slot_date, status)`
- `idx_orders_student` on `orders(student_id, created_at DESC)`
- `idx_orders_slot_status` on `orders(slot_instance_id, status)`
- `idx_orders_pending_expiry` on `orders(status, hold_expires_at)` WHERE `status = 'PENDING_PAYMENT'`
- `idx_pickup_passes_token_hash` on `pickup_passes(token_hash)`

---

## 4. V2 Extension: Daily Kitchen Tie-Up & Monthly Billing (`V2__meal_plans_and_monthly_billing.sql`)

- **`orders.billing_mode`:** `PREPAID` (one-off break orders) or `MONTHLY_TIEUP` (daily scheduled tie-up orders billed monthly).
- **`meal_plan_templates`:** Recurring per-window student preferences (`student_id`, `collection_window_id`, `restaurant_id`, `pickup_point_id`, `break_menu_item_id`, `quantity`, `is_active`).
- **`daily_meal_entries`:** Materialized daily entries (`SCHEDULED`, `SWAPPED`, `SKIPPED`, `COLLECTED`, `MISSED_COLLECTION`, `CANCELLED`) linked to `orders(id)`. Skipped/cancelled entries before cutoff bill `₹0`.
- **`monthly_bills`:** Consolidated monthly statement per `(student_id, billing_month)` tracking `meals_eaten_count`, `meals_skipped_count`, `total_amount_paise`, `saved_amount_paise`, and `status` (`OPEN` / `PAID`).

