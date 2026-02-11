const express = require("express");
const router = express.Router();
const {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  checkAvailability,
} = require("../controllers/roomController");
const { auth, authorize } = require("../middleware/auth");

router.get("/", auth, getAllRooms);
router.get("/availability", auth, checkAvailability);
router.get("/:id", auth, getRoomById);
router.post("/", auth, authorize("admin", "manager"), createRoom);
router.put("/:id", auth, authorize("admin", "manager"), updateRoom);
router.delete("/:id", auth, authorize("admin"), deleteRoom);

module.exports = router;
