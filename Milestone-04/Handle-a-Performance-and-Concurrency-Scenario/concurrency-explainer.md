# Concurrency Explainer

## 1) Root cause: why check-then-insert fails

The original booking flow does two separate database operations: it first checks whether a booking already exists for a given `(seatId, showId)`, and only after that it inserts a new booking. Under low traffic, this looks correct. Under concurrent load, it fails because both operations are separated by a time gap.

If two requests arrive almost at the same time, both can run the check before either request inserts anything. Both checks return "seat is free", and both requests continue to create a booking. This is a classic race condition: correctness depends on timing, and timing is nondeterministic under real traffic. The app logic appears safe in single-request testing but breaks in production contention.

## 2) Why the unique constraint fixes it

The real fix must be atomic and enforced by the database engine, because the database is the only layer that serializes concurrent writes reliably. Adding `@@unique([seatId, showId])` to `Booking` means there can never be two rows with the same seat and show combination.

With that constraint, both requests can still reach `create()`, but the database guarantees only one insert can commit. The other insert fails with a uniqueness violation. This fully closes the check-then-insert gap because the "check" and "write guarantee" happen together as part of one atomic write rule in the DB.

## 3) Why rate limiter alone is not enough

Rate limiting protects capacity, not data correctness. A limiter like 10 requests/minute per IP helps against bot floods and protects CPU/DB resources by rejecting excess requests with `429 Too Many Requests`. That is important operational defense.

However, rate limiting cannot prevent race conditions across different users, different IPs, or even allowed requests within the same limit window. Two valid requests can still arrive nearly simultaneously and race each other. So rate limiting is defense layer 1 (traffic control), while the unique constraint is defense layer 2 (consistency guarantee). Both are necessary for a production-safe endpoint.

## 4) Why catch P2002 and return 409

Once uniqueness is enforced, "duplicate booking attempts" become expected business conflicts, not server failures. Prisma throws `P2002` when a unique constraint is violated. Catching this error and returning `409 Conflict` tells the client that the request was syntactically valid, but the seat is no longer available.

Returning `500` would be misleading because the server is not broken; it is correctly enforcing business rules. Returning `409` gives clients a deterministic outcome they can handle (e.g., ask user to pick another seat) and keeps API behavior explicit and predictable under concurrency.
