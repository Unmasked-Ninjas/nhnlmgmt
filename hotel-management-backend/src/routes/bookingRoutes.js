const express = require("express");
const router = express.Router();
const {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  checkIn,
  checkOut,
  cancelBooking,
} = require("../controllers/bookingController");
const { auth, authorize } = require("../middleware/auth");

router.get("/", auth, getAllBookings);
router.get("/:id", auth, getBookingById);
router.post("/", auth, createBooking);
router.put("/:id", auth, updateBooking);
router.patch("/:id/checkin", auth, checkIn);
router.patch("/:id/checkout", auth, checkOut);
router.patch("/:id/cancel", auth, cancelBooking);

module.exports = router;
