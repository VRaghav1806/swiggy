-- Daily Meal Tie-Up Plans, Daily Overrides (Swap / Skip), and Monthly Post-Paid Billing

ALTER TABLE orders
    ADD COLUMN billing_mode VARCHAR(20) NOT NULL DEFAULT 'PREPAID';

CREATE TABLE meal_plan_templates (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    collection_window_id BIGINT NOT NULL REFERENCES collection_windows(id),
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(id),
    pickup_point_id BIGINT NOT NULL REFERENCES pickup_points(id),
    break_menu_item_id BIGINT NOT NULL REFERENCES break_menu_items(id),
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_student_window_template UNIQUE (student_id, collection_window_id)
);

CREATE TABLE monthly_bills (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    billing_month VARCHAR(7) NOT NULL,
    meals_eaten_count INT NOT NULL DEFAULT 0,
    meals_skipped_count INT NOT NULL DEFAULT 0,
    total_amount_paise INT NOT NULL DEFAULT 0,
    saved_amount_paise INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    paid_at TIMESTAMPTZ,
    payment_reference VARCHAR(100),
    CONSTRAINT uq_student_billing_month UNIQUE (student_id, billing_month)
);

CREATE TABLE daily_meal_entries (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    slot_date DATE NOT NULL,
    collection_window_id BIGINT NOT NULL REFERENCES collection_windows(id),
    template_id BIGINT REFERENCES meal_plan_templates(id),
    slot_instance_id BIGINT REFERENCES slot_instances(id),
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(id),
    pickup_point_id BIGINT NOT NULL REFERENCES pickup_points(id),
    break_menu_item_id BIGINT NOT NULL REFERENCES break_menu_items(id),
    meal_name_snapshot VARCHAR(120) NOT NULL,
    restaurant_name_snapshot VARCHAR(150) NOT NULL,
    unit_price_paise INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL,
    order_id BIGINT REFERENCES orders(id),
    monthly_bill_id BIGINT REFERENCES monthly_bills(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_student_date_window UNIQUE (student_id, slot_date, collection_window_id)
);

CREATE INDEX idx_daily_meal_student_date ON daily_meal_entries (student_id, slot_date);
CREATE INDEX idx_meal_plan_student ON meal_plan_templates (student_id, is_active);

