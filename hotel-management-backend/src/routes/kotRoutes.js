const express = require("express");
const router = express.Router();
const {
  getAllKOTs,
  getKOTById,
  createKOT,
  updateKOT,
  updateKOTStatus,
  deleteKOT,
  getMenuItems,
  getOccupiedRooms,
} = require("../controllers/kotController");
const { auth } = require("../middleware/auth");

// Get menu items
router.get("/menu-items", auth, getMenuItems);

// Get occupied rooms
router.get("/occupied-rooms", auth, getOccupiedRooms);

// KOT routes
router.get("/", auth, getAllKOTs);
router.get("/:id", auth, getKOTById);
router.post("/", auth, createKOT);
router.put("/:id", auth, updateKOT);
router.patch("/:id/status", auth, updateKOTStatus);
router.delete("/:id", auth, deleteKOT);

module.exports = router;
