ALTER TABLE orders ADD COLUMN reservation_expires_at TEXT;
CREATE INDEX IF NOT EXISTS idx_orders_status_expiry ON orders(status, reservation_expires_at);
