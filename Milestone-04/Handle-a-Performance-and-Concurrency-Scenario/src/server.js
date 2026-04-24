require("dotenv").config();
const express = require("express");
const bookingRoutes = require("./routes/bookings");

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());
app.use("/bookings", bookingRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(port, () => {
  console.log(`QuickSeat running on port ${port}`);
});
