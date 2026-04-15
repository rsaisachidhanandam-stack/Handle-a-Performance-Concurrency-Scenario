# Composite Index Investigation

## Query Investigated

```sql
SELECT *
FROM orders
WHERE customer_id = 451
  AND status = 'completed';
```

## Baseline Observation

- As data volume grows, this query slows down significantly.
- `EXPLAIN ANALYZE` is used to verify whether PostgreSQL chooses a sequential scan or index-based access.
- Initial expectation: without an aligned index, planner may prefer a sequential scan.

## Incorrect Index Attempt

```sql
CREATE INDEX idx_orders_wrong_status_customer
ON orders (status, customer_id);
```

### Why this index is ineffective

- The query pattern is driven by `customer_id` and then narrowed by `status`.
- With `(status, customer_id)`, the index is physically ordered by `status` first.
- This ordering is less aligned with the query's lookup pattern, so PostgreSQL may not get the most efficient access path for this workload.

## Corrected Index

```sql
DROP INDEX IF EXISTS idx_orders_wrong_status_customer;

CREATE INDEX idx_orders_correct_customer_status
ON orders (customer_id, status);
```

### Why this index works better

- The index starts with `customer_id`, which matches the query's primary filtering key.
- PostgreSQL can navigate directly to the customer-specific range and then apply `status` as the next key.
- This typically reduces scanned rows and improves query execution time.

## Left-Most Prefix Rule

For index `(customer_id, status, created_at)`:

- Efficient:
  - `WHERE customer_id = ...`
  - `WHERE customer_id = ... AND status = ...`
  - `WHERE customer_id = ... AND status = ... AND created_at > ...`
- Less efficient:
  - `WHERE status = ...` (missing the left-most column)
  - `WHERE created_at > ...` (missing leading columns)

## Summary

- Composite indexes are not only about included columns; order is critical.
- Incorrect ordering can cause partial usage or avoidance of the index.
- Correcting order to match filter access patterns improves planner choices and query performance.

