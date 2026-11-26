const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware.js");

const { 
  register,
  login,
  me,
  changePassword,
} = require("../controllers/authController.js");

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, me);
router.put("/change-password", protect, changePassword);

module.exports = router;
