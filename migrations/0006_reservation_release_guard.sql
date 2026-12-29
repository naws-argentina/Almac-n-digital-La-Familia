ALTER TABLE orders ADD COLUMN reservation_released INTEGER NOT NULL DEFAULT 0 CHECK(reservation_released IN (0,1));
CREATE INDEX IF NOT EXISTS idx_orders_reservation_released ON orders(status, reservation_released);
