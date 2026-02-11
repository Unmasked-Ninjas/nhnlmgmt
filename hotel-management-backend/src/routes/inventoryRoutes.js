const express = require("express");
const router = express.Router();
const { auth, authorize } = require("../middleware/auth");

// Placeholder routes - implement controllers similarly
router.get("/", auth, (req, res) =>
  res.json({ message: "Get all inventory items" }),
);
router.get("/low-stock", auth, (req, res) =>
  res.json({ message: "Get low stock items" }),
);
router.get("/:id", auth, (req, res) =>
  res.json({ message: "Get inventory item by ID" }),
);
router.post("/", auth, authorize("admin", "manager"), (req, res) =>
  res.json({ message: "Create inventory item" }),
);
router.put("/:id", auth, authorize("admin", "manager"), (req, res) =>
  res.json({ message: "Update inventory item" }),
);
router.patch("/:id/stock", auth, (req, res) =>
  res.json({ message: "Update stock" }),
);

module.exports = router;
