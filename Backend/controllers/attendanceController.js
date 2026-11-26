const Attendance = require("../models/Attendance.js");
const asyncHandler = require("../utils/asyncHandler.js");
const Student = require("../models/Student.js");

const markAttendance = asyncHandler(async (req, res) => {
  const { class: classId, subject, date, records } = req.body;
  if (!classId || !subject || !date || !Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ success: false, message: "class, subject, date and non-empty records are required" });
  }

  const students = await Student.find({ class: classId }).select("_id");
  const allowed = new Set(students.map((s) => String(s._id)));
  const invalid = records.some((r) => !allowed.has(String(r.student)) || !["present", "absent", "late"].includes(r.status));
  if (invalid) return res.status(400).json({ success: false, message: "Records contain an invalid student or status" });

  const item = await Attendance.create({
    class: classId, subject, date: new Date(date), markedBy: req.user._id, records
  });
  res.status(201).json({ success: true, data: item });
});

const getAttendance = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.class) filter.class = req.query.class;
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.month) {
    const start = new Date(`${req.query.month}-01T00:00:00.000Z`);
    if (Number.isNaN(start.getTime())) return res.status(400).json({ success: false, message: "month must be YYYY-MM" });
    const end = new Date(start);
    end.setUTCMonth(end.getUTCMonth() + 1);
    filter.date = { $gte: start, $lt: end };
  }
  const items = await Attendance.find(filter).populate("class subject markedBy", "name email code").populate("records.student");
  res.json({ success: true, count: items.length, data: items });
});

const updateAttendance = asyncHandler(async (req, res) => {
  const item = await Attendance.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Attendance record not found" });
  if (req.user.role === "teacher" && String(item.markedBy) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: "You can edit only attendance you marked" });
  }
  if (req.body.records) item.records = req.body.records;
  if (req.body.date) item.date = new Date(req.body.date);
  await item.save();
  res.json({ success: true, data: item });
});

const getMyAttendance = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });

  const attendance = await Attendance.find({ "records.student": student._id })
    .populate("subject", "name code").populate("class", "name section");
  let present = 0, total = 0;
  const records = [];
  for (const item of attendance) {
    const match = item.records.find((r) => String(r.student) === String(student._id));
    if (match) {
      total++;
      if (match.status === "present" || match.status === "late") present++;
      records.push({ date: item.date, subject: item.subject, class: item.class, status: match.status });
    }
  }
  res.json({
    success: true,
    data: { totalDays: total, presentDays: present, percentage: total ? Number((present / total * 100).toFixed(2)) : 0, records }
  });
});


module.exports = {
  markAttendance,
  getAttendance,
  updateAttendance,
  getMyAttendance,
};