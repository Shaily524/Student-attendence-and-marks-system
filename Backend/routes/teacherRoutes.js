
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware.js");
const authorize = require("../middleware/roleMiddleware.js");
const Teacher = require("../models/Teacher.js");
const asyncHandler = require("../utils/asyncHandler.js");

router.get(
  "/me",
  protect,
  authorize("teacher"),
  asyncHandler(async (req, res) => {
    const teacher = await Teacher.findOne({
      user: req.user._id,
    }).populate("subjects");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    res.json({
      success: true,
      data: teacher,
    });
  })
);

module.exports = router;
