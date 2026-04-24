const { Prisma } = require("@prisma/client");
const prisma = require("../lib/prisma");

async function createBooking({ userId, seatId, showId }) {
  try {
    const booking = await prisma.booking.create({
      data: { userId, seatId, showId }
    });

    return {
      ok: true,
      status: 201,
      data: booking
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        ok: false,
        status: 409,
        message: "Seat already taken for this show."
      };
    }

    throw error;
  }
}

module.exports = {
  createBooking
};
