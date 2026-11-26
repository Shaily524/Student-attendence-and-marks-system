
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware.js");
const authorize = require("../middleware/roleMiddleware.js");

const {
  markAttendance,
  getAttendance,
  updateAttendance,
  getMyAttendance,
} = require("../controllers/attendanceController.js");

router.use(protect);

router.get("/my", authorize("student"), getMyAttendance);
router.get("/", authorize("admin", "teacher"), getAttendance);
router.post("/", authorize("admin", "teacher"), markAttendance);
router.put("/:id", authorize("admin", "teacher"), updateAttendance);

module.exports = router;
