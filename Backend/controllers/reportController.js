
const Student = require("../models/Student.js");
const Attendance = require("../models/Attendance.js");
const Marks = require("../models/Marks.js");
const asyncHandler = require("../utils/asyncHandler.js");

const getDashboardSummary = asyncHandler(async (req, res) => {
  const [students, attendanceRecords, marksRecords] = await Promise.all([
    Student.countDocuments(),
    Attendance.countDocuments(),
    Marks.countDocuments(),
  ]);

  res.json({
    success: true,
    data: {
      students,
      attendanceRecords,
      marksRecords,
    },
  });
});

const getDefaulters = asyncHandler(async (req, res) => {
  const threshold = Math.min(
    100,
    Math.max(0, Number(req.query.threshold || 75))
  );

  const students = await Student.find()
    .populate("user", "name email")
    .populate("class", "name section");

  const attendance = await Attendance.find();
  const totals = new Map();

  for (const record of attendance) {
    for (const entry of record.records) {
      const id = String(entry.student);

      if (!totals.has(id)) {
        totals.set(id, { total: 0, present: 0 });
      }

      const value = totals.get(id);
      value.total++;

      if (entry.status === "present" || entry.status === "late") {
        value.present++;
      }
    }
  }

  const data = students
    .map((student) => {
      const stats = totals.get(String(student._id)) || {
        total: 0,
        present: 0,
      };

      const percentage = stats.total
        ? Number(((stats.present / stats.total) * 100).toFixed(2))
        : 0;

      return {
        student,
        totalDays: stats.total,
        presentDays: stats.present,
        percentage,
      };
    })
    .filter(
      (item) =>
        item.totalDays > 0 && item.percentage < threshold
    );

  res.json({
    success: true,
    threshold,
    count: data.length,
    data,
  });
});

module.exports = {
  getDashboardSummary,
  getDefaulters,
};
