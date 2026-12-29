-- Orders placed on the website. Runs automatically on server start (idempotent).

CREATE TABLE IF NOT EXISTS orders (
    id              SERIAL PRIMARY KEY,
    customer_name   VARCHAR(100) NOT NULL,
    phone           VARCHAR(20)  NOT NULL,
    email           VARCHAR(254) NOT NULL,
    address         VARCHAR(300) NOT NULL,
    payment_method  VARCHAR(30)  NOT NULL,
    total_amount    INTEGER      NOT NULL CHECK (total_amount >= 0),
    status          VARCHAR(20)  NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
    id              SERIAL PRIMARY KEY,
    order_id        INTEGER      NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id      VARCHAR(60)  NOT NULL,
    product_name    VARCHAR(100) NOT NULL,
    unit_price      INTEGER      NOT NULL CHECK (unit_price >= 0),
    quantity        INTEGER      NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    line_total      INTEGER      NOT NULL CHECK (line_total >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at    ON orders(created_at);
