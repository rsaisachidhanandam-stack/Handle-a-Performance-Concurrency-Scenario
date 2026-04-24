const express = require("express");
const { bookingLimiter } = require("../middleware/rateLimiter");
const { createBooking } = require("../services/bookingService");

const router = express.Router();

router.post("/book", bookingLimiter, async (req, res, next) => {
  try {
    const { userId, seatId, showId } = req.body;

    if (!userId || !seatId || !showId) {
      return res.status(400).json({ message: "userId, seatId and showId are required." });
    }

    const result = await createBooking({ userId, seatId, showId });

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.status(201).json(result.data);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
