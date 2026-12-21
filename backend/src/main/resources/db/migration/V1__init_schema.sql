-- Swiggy BreakSure Initial Schema (PostgreSQL 16)

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role VARCHAR(30) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE campuses (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(30) NOT NULL UNIQUE,
    city VARCHAR(80) NOT NULL,
    allowed_email_domains TEXT,
    access_code VARCHAR(30),
    admin_user_id BIGINT REFERENCES users(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE students (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
    campus_id BIGINT NOT NULL REFERENCES campuses(id),
    verification_method VARCHAR(30) NOT NULL,
    campus_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at TIMESTAMPTZ
);

CREATE TABLE pickup_points (
    id BIGSERIAL PRIMARY KEY,
    campus_id BIGINT NOT NULL REFERENCES campuses(id),
    name VARCHAR(120) NOT NULL,
    location_details VARCHAR(255) NOT NULL,
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    max_concurrent_orders INT NOT NULL CHECK (max_concurrent_orders > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE pickup_staff_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
    pickup_point_id BIGINT NOT NULL REFERENCES pickup_points(id)
);

CREATE TABLE collection_windows (
    id BIGSERIAL PRIMARY KEY,
    campus_id BIGINT NOT NULL REFERENCES campuses(id),
    name VARCHAR(80) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    default_cutoff_minutes INT NOT NULL DEFAULT 30,
    grace_period_minutes INT NOT NULL DEFAULT 15,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE restaurants (
    id BIGSERIAL PRIMARY KEY,
    owner_user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    fssai_number VARCHAR(30),
    approval_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE restaurant_campus_links (
    id BIGSERIAL PRIMARY KEY,
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(id),
    campus_id BIGINT NOT NULL REFERENCES campuses(id),
    pickup_point_id BIGINT NOT NULL REFERENCES pickup_points(id),
    default_slot_capacity INT NOT NULL CHECK (default_slot_capacity > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_restaurant_campus_pickup UNIQUE (restaurant_id, campus_id, pickup_point_id)
);

CREATE TABLE break_menu_items (
    id BIGSERIAL PRIMARY KEY,
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(id),
    name VARCHAR(120) NOT NULL,
    description VARCHAR(255),
    price_paise INT NOT NULL CHECK (price_paise > 0),
    is_veg BOOLEAN NOT NULL DEFAULT TRUE,
    is_available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE slot_instances (
    id BIGSERIAL PRIMARY KEY,
    campus_id BIGINT NOT NULL REFERENCES campuses(id),
    pickup_point_id BIGINT NOT NULL REFERENCES pickup_points(id),
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(id),
    collection_window_id BIGINT NOT NULL REFERENCES collection_windows(id),
    slot_date DATE NOT NULL,
    window_start_at TIMESTAMPTZ NOT NULL,
    window_end_at TIMESTAMPTZ NOT NULL,
    order_cutoff_at TIMESTAMPTZ NOT NULL,
    max_capacity INT NOT NULL CHECK (max_capacity >= 0),
    reserved_count INT NOT NULL DEFAULT 0 CHECK (reserved_count >= 0),
    confirmed_count INT NOT NULL DEFAULT 0 CHECK (confirmed_count >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    CONSTRAINT chk_slot_capacity CHECK (reserved_count + confirmed_count <= max_capacity),
    CONSTRAINT uq_slot_instance UNIQUE (restaurant_id, pickup_point_id, collection_window_id, slot_date)
);

CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    order_ref VARCHAR(30) NOT NULL UNIQUE,
    idempotency_key VARCHAR(64) NOT NULL UNIQUE,
    student_id BIGINT NOT NULL REFERENCES students(id),
    slot_instance_id BIGINT NOT NULL REFERENCES slot_instances(id),
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(id),
    pickup_point_id BIGINT NOT NULL REFERENCES pickup_points(id),
    total_amount_paise INT NOT NULL CHECK (total_amount_paise > 0),
    status VARCHAR(30) NOT NULL,
    hold_expires_at TIMESTAMPTZ,
    dispatch_reference VARCHAR(100),
    cancellation_reason VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    break_menu_item_id BIGINT NOT NULL REFERENCES break_menu_items(id),
    item_name_snapshot VARCHAR(120) NOT NULL,
    unit_price_paise INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0)
);

CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE REFERENCES orders(id),
    gateway VARCHAR(20) NOT NULL,
    gateway_order_id VARCHAR(100) NOT NULL UNIQUE,
    gateway_payment_id VARCHAR(100) UNIQUE,
    amount_paise INT NOT NULL,
    status VARCHAR(20) NOT NULL,
    webhook_event_id VARCHAR(100) UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pickup_passes (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE REFERENCES orders(id),
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    raw_token_encrypted VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL,
    used_at TIMESTAMPTZ,
    verified_by_staff_id BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_status_history (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    changed_by_user_id BIGINT REFERENCES users(id),
    note VARCHAR(255),
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_slot_instances_lookup ON slot_instances (campus_id, slot_date, status);
CREATE INDEX idx_orders_student ON orders (student_id, created_at DESC);
CREATE INDEX idx_orders_slot_status ON orders (slot_instance_id, status);
CREATE INDEX idx_orders_pending_expiry ON orders (status, hold_expires_at) WHERE status = 'PENDING_PAYMENT';
CREATE INDEX idx_pickup_passes_token_hash ON pickup_passes (token_hash);

