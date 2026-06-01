const express = require("express");
const router = express.Router();
const { auth } = require("../middleware/auth");
const billingController = require("../controllers/billingController");

// Get occupied rooms for checkout
router.get(
  "/occupied-rooms",
  auth,
  billingController.getOccupiedRoomsForCheckout,
);

// Get walk-in KOTs for checkout
router.get("/walkin-kots", auth, billingController.getWalkinKotsForCheckout);

// Get checkout invoice for a booking
router.get("/invoice/:bookingId", auth, billingController.getCheckoutInvoice);

// Get checkout invoice for a walk-in KOT
router.get(
  "/walkin-invoice/:kotId",
  auth,
  billingController.getWalkinCheckoutInvoice,
);

// Process checkout
router.post("/checkout", auth, billingController.processCheckout);

// Process checkout for walk-in KOTs
router.post("/walkin-checkout", auth, billingController.processWalkinCheckout);

module.exports = router;
