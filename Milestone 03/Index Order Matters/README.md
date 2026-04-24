# Index Order Matters | Challenge #4

This repository section documents an investigation into why an existing composite index does not improve query performance, and how correcting index column order changes PostgreSQL execution behavior.

## Objective

- Run a multi-column filter query.
- Create an intentionally incorrect composite index.
- Observe planner behavior with `EXPLAIN ANALYZE`.
- Fix column order in the index.
- Explain why corrected ordering improves performance.

## Query Under Investigation

```sql
SELECT *
FROM orders
WHERE customer_id = 451
  AND status = 'completed';
```

## Files

- `index_experiment.sql` - SQL commands for the full experiment flow.
- `Changes.md` - explanation of baseline, incorrect index, corrected index, and the left-most prefix rule.

## How To Run

1. Setup PostgreSQL and load the dataset from the assignment starter project.
2. Open `psql` connected to your challenge database.
3. Run commands from `index_experiment.sql` in order.
4. Capture the `EXPLAIN ANALYZE` outputs and include them in your PR description.

## Key Learning

For composite indexes, the order of indexed columns directly affects whether the planner can use the index efficiently. Index design must match real filter access patterns, not just include the same columns.

