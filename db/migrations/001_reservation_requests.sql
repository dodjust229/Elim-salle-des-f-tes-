CREATE TABLE IF NOT EXISTS reservation_requests (
 id BIGSERIAL PRIMARY KEY,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 full_name VARCHAR(120) NOT NULL,
 phone VARCHAR(40) NOT NULL,
 email VARCHAR(160),
 event_type VARCHAR(80) NOT NULL,
 event_date DATE NOT NULL,
 guest_count INTEGER NOT NULL CHECK(guest_count BETWEEN 1 AND 10000),
 message TEXT,
 status VARCHAR(20) NOT NULL DEFAULT 'new'
);
ALTER TABLE reservation_requests ADD COLUMN IF NOT EXISTS language VARCHAR(2) NOT NULL DEFAULT 'fr';
CREATE INDEX IF NOT EXISTS reservation_requests_created_at_idx ON reservation_requests(created_at DESC);
