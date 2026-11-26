const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware.js");
const authorize = require("../middleware/roleMiddleware.js");

const {
  createMarks,
  getMarks,
  updateMarks,
  getMyMarks,
} = require("../controllers/marksController.js");

router.use(protect);

router.get("/my", authorize("student"), getMyMarks);
router.get("/", authorize("admin", "teacher"), getMarks);
router.post("/", authorize("admin", "teacher"), createMarks);
router.put("/:id", authorize("admin", "teacher"), updateMarks);

module.exports = router;
