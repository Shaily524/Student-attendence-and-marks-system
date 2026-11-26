const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware.js");
const authorize = require("../middleware/roleMiddleware.js");
const Student = require("../models/Student.js");
const asyncHandler = require("../utils/asyncHandler.js");

router.get(
  "/me",
  protect,
  authorize("student"),
  asyncHandler(async (req, res) => {
    const student = await Student.findOne({
      user: req.user._id,
    })
      .populate("class")
      .populate("user", "name email");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    res.json({
      success: true,
      data: student,
    });
  })
);

module.exports = router;
