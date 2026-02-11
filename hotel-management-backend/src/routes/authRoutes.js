const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getCurrentUser,
  updatePassword,
} = require("../controllers/authController");
const { auth } = require("../middleware/auth");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", auth, getCurrentUser);
router.put("/password", auth, updatePassword);

module.exports = router;
