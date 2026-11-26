const Marks = require("../models/Marks.js");
const Student = require("../models/Student.js");
const Exam = require("../models/Exam.js");
const asyncHandler = require("../utils/asyncHandler.js");
const calculateGrade = require("../utils/gradeCalculator.js");

const createMarks = asyncHandler(async (req, res) => {
  const { student, subject, exam, marksObtained, remarks } = req.body;
  if (!student || !subject || !exam || marksObtained === undefined) {
    return res.status(400).json({ success: false, message: "student, subject, exam and marksObtained are required" });
  }
  const examDoc = await Exam.findById(exam);
  if (!examDoc) return res.status(404).json({ success: false, message: "Exam not found" });
  if (Number(marksObtained) > examDoc.maxMarks) {
    return res.status(400).json({ success: false, message: `Marks cannot exceed ${examDoc.maxMarks}` });
  }
  const item = await Marks.create({ student, subject, exam, marksObtained, remarks });
  res.status(201).json({ success: true, data: item });
});

const getMarks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.student) filter.student = req.query.student;
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.exam) filter.exam = req.query.exam;
  const items = await Marks.find(filter).populate("student").populate("subject").populate("exam");
  res.json({ success: true, count: items.length, data: items });
});

const updateMarks = asyncHandler(async (req, res) => {
  const item = await Marks.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Marks record not found" });
  const examDoc = await Exam.findById(item.exam);
  const nextMarks = req.body.marksObtained ?? item.marksObtained;
  if (Number(nextMarks) > examDoc.maxMarks || Number(nextMarks) < 0) {
    return res.status(400).json({ success: false, message: `Marks must be between 0 and ${examDoc.maxMarks}` });
  }
  item.marksObtained = nextMarks;
  if (req.body.remarks !== undefined) item.remarks = req.body.remarks;
  await item.save();
  res.json({ success: true, data: item });
});

const getMyMarks = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const filter = { student: student._id };
  if (req.query.exam) filter.exam = req.query.exam;
  const items = await Marks.find(filter).populate("subject", "name code").populate("exam", "name maxMarks date");
  const data = items.map((item) => {
    const percentage = item.exam.maxMarks ? Number((item.marksObtained / item.exam.maxMarks * 100).toFixed(2)) : 0;
    return {
      _id: item._id, subject: item.subject, exam: item.exam,
      marksObtained: item.marksObtained, percentage, grade: calculateGrade(percentage), remarks: item.remarks
    };
  });
  res.json({ success: true, count: data.length, data });
});



module.exports = { createMarks, getMarks, updateMarks, getMyMarks };
