CREATE TABLE IF NOT EXISTS reservation_requests (
 id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 full_name VARCHAR(100) NOT NULL, phone VARCHAR(40) NOT NULL, email VARCHAR(160),
 event_type VARCHAR(24) NOT NULL CHECK(event_type IN ('wedding','birthday','family','gala','conference','professional','other')),
 event_date DATE NOT NULL, guest_count INTEGER NOT NULL CHECK(guest_count BETWEEN 1 AND 10000),
 message VARCHAR(1000), language VARCHAR(2) NOT NULL DEFAULT 'fr' CHECK(language IN ('fr','en','de','es')),
 status VARCHAR(20) NOT NULL DEFAULT 'new'
);