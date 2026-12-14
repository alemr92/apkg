CREATE TABLE accounts (
    id BIGINT PRIMARY KEY,
    email_address VARCHAR(255) NOT NULL,
    display_name VARCHAR(120),
    created_at TIMESTAMP
);
