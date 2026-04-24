# QuickSeat - Handle a Performance and Concurrency Scenario

This project implements a concurrency-safe seat booking endpoint with a two-layer defense:

1. Rate limiting to control request floods.
2. Database unique constraint to prevent duplicate seat bookings.

## Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Run migration and generate Prisma client:

   ```bash
   npx prisma migrate dev --name add-booking-unique-constraint
   ```

4. Start server:

   ```bash
   npm run dev
   ```

## Endpoint

- `POST /bookings/book`
  - Body:
    ```json
    {
      "userId": 1,
      "seatId": 10,
      "showId": 3
    }
    ```
  - `201` on success
  - `409` if seat already booked for that show
  - `429` if rate limit exceeded

## Files changed for challenge

- `src/routes/bookings.js`
- `src/services/bookingService.js`
- `src/middleware/rateLimiter.js`
- `prisma/schema.prisma`
- `concurrency-explainer.md`
