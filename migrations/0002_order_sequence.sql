CREATE TABLE IF NOT EXISTS order_sequence (id INTEGER PRIMARY KEY CHECK(id=1), next_number INTEGER NOT NULL CHECK(next_number BETWEEN 1 AND 10000));
INSERT OR IGNORE INTO order_sequence(id,next_number) VALUES(1,1);
