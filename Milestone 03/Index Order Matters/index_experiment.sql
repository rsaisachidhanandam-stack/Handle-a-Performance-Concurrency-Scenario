-- Index Order Matters | Challenge #4
-- Run this script step-by-step in psql.

-- 1) Baseline: inspect plan before index experiment
EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE customer_id = 451
  AND status = 'completed';

-- 2) Incorrect index order (intentionally suboptimal for this filter pattern)
CREATE INDEX IF NOT EXISTS idx_orders_wrong_status_customer
ON orders (status, customer_id);

EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE customer_id = 451
  AND status = 'completed';

-- 3) Fix index order
DROP INDEX IF EXISTS idx_orders_wrong_status_customer;

CREATE INDEX IF NOT EXISTS idx_orders_correct_customer_status
ON orders (customer_id, status);

EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE customer_id = 451
  AND status = 'completed';

-- 4) Optional: show index list for verification
SELECT
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename = 'orders';
