-- Users
CREATE TABLE IF NOT EXISTS users (
    id          BIGSERIAL PRIMARY KEY,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP,
    username    VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    role        VARCHAR(50)
);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
    id          BIGSERIAL PRIMARY KEY,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP,
    name        VARCHAR(255),
    email       VARCHAR(255)
);

-- Products
CREATE TABLE IF NOT EXISTS products (
    id              BIGSERIAL PRIMARY KEY,
    created_at      TIMESTAMP,
    updated_at      TIMESTAMP,
    name            VARCHAR(255),
    category        VARCHAR(255),
    price_per_unit  NUMERIC(38, 2),
    stock           INTEGER NOT NULL DEFAULT 0
);

-- Sales
CREATE TABLE IF NOT EXISTS sales (
    id           BIGSERIAL PRIMARY KEY,
    created_at   TIMESTAMP,
    updated_at   TIMESTAMP,
    product_id   BIGINT NOT NULL REFERENCES products(id),
    customer_id  BIGINT NOT NULL REFERENCES customers(id),
    user_id      BIGINT NOT NULL REFERENCES users(id),
    category     VARCHAR(255),
    total_amount NUMERIC(38, 2),
    quantity     INTEGER NOT NULL DEFAULT 0
);

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
    id         BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    content    VARCHAR(255),
    rating     INTEGER NOT NULL DEFAULT 0,
    sale_id    BIGINT NOT NULL UNIQUE REFERENCES sales(id)
);

-- Review tokens
CREATE TABLE IF NOT EXISTS review_tokens (
    id          BIGSERIAL PRIMARY KEY,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP,
    token       VARCHAR(255) NOT NULL UNIQUE,
    expiry_date TIMESTAMP NOT NULL,
    consumed    BOOLEAN NOT NULL DEFAULT FALSE,
    sale_id     BIGINT NOT NULL UNIQUE REFERENCES sales(id)
);
