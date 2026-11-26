
const bcrypt = require("bcryptjs");
const User = require("../models/User.js");
const Student = require("../models/Student.js");
const Teacher = require("../models/Teacher.js");
const SchoolClass = require("../models/Class.js");
const Subject = require("../models/Subject.js");
const Exam = require("../models/Exam.js");
const asyncHandler = require("../utils/asyncHandler.js");

async function createAccount(req, res, role) {
  const { name, email, password, ...profile } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters",
    });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const exists = await User.findOne({ email: normalizedEmail });

  if (exists) {
    return res.status(409).json({
      success: false,
      message: "Email already exists",
    });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
    role,
  });

  let record = null;

  if (role === "student") {
    if (!profile.rollNo || !profile.class) {
      await User.findByIdAndDelete(user._id);

      return res.status(400).json({
        success: false,
        message: "rollNo and class are required for a student",
      });
    }

    record = await Student.create({
      user: user._id,
      rollNo: profile.rollNo,
      class: profile.class,
      guardianName: profile.guardianName,
      guardianPhone: profile.guardianPhone,
      dob: profile.dob,
    });
  } else {
    if (!profile.employeeId) {
      await User.findByIdAndDelete(user._id);

      return res.status(400).json({
        success: false,
        message: "employeeId is required for a teacher",
      });
    }

    record = await Teacher.create({
      user: user._id,
      employeeId: profile.employeeId,
    });
  }

  return res.status(201).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      profile: record,
    },
  });
}

const createStudent = asyncHandler(async (req, res) => {
  return createAccount(req, res, "student");
});

const createTeacher = asyncHandler(async (req, res) => {
  return createAccount(req, res, "teacher");
});

const getStudents = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.class) {
    filter.class = req.query.class;
  }

  const students = await Student.find(filter)
    .populate("user", "name email isActive")
    .populate("class");

  res.json({
    success: true,
    count: students.length,
    data: students,
  });
});

const getTeachers = asyncHandler(async (req, res) => {
  const teachers = await Teacher.find()
    .populate("user", "name email isActive")
    .populate("subjects");

  res.json({
    success: true,
    count: teachers.length,
    data: teachers,
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate("user", "name email")
    .populate("class");

  if (!student) {
    return res.status(404).json({
      success: false,
      message: "Student not found",
    });
  }

  res.json({ success: true, data: student });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({
      success: false,
      message: "Student not found",
    });
  }

  await Student.deleteOne({ _id: student._id });
  await User.findByIdAndDelete(student.user);

  res.json({ success: true, message: "Student deleted" });
});

const deleteTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);

  if (!teacher) {
    return res.status(404).json({
      success: false,
      message: "Teacher not found",
    });
  }

  await Teacher.deleteOne({ _id: teacher._id });
  await User.findByIdAndDelete(teacher.user);

  res.json({ success: true, message: "Teacher deleted" });
});

// Classes
const createClass = asyncHandler(async (req, res) => {
  const item = await SchoolClass.create(req.body);

  res.status(201).json({ success: true, data: item });
});

const getClasses = asyncHandler(async (req, res) => {
  const items = await SchoolClass.find().sort({ name: 1, section: 1 });

  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

const updateClass = asyncHandler(async (req, res) => {
  const item = await SchoolClass.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Class not found",
    });
  }

  res.json({ success: true, data: item });
});

const deleteClass = asyncHandler(async (req, res) => {
  const item = await SchoolClass.findByIdAndDelete(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Class not found",
    });
  }

  res.json({ success: true, message: "Class deleted" });
});

// Subjects
const createSubject = asyncHandler(async (req, res) => {
  const item = await Subject.create(req.body);

  res.status(201).json({ success: true, data: item });
});

const getSubjects = asyncHandler(async (req, res) => {
  const items = await Subject.find()
    .populate("class")
    .populate({
      path: "teacher",
      populate: { path: "user", select: "name email" },
    });

  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

const updateSubject = asyncHandler(async (req, res) => {
  const item = await Subject.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Subject not found",
    });
  }

  res.json({ success: true, data: item });
});

const deleteSubject = asyncHandler(async (req, res) => {
  const item = await Subject.findByIdAndDelete(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Subject not found",
    });
  }

  res.json({ success: true, message: "Subject deleted" });
});

// Exams
const createExam = asyncHandler(async (req, res) => {
  const item = await Exam.create(req.body);

  res.status(201).json({ success: true, data: item });
});

const getExams = asyncHandler(async (req, res) => {
  const items = await Exam.find().populate("class");

  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

const updateExam = asyncHandler(async (req, res) => {
  const item = await Exam.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Exam not found",
    });
  }

  res.json({ success: true, data: item });
});

const deleteExam = asyncHandler(async (req, res) => {
  const item = await Exam.findByIdAndDelete(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Exam not found",
    });
  }

  res.json({ success: true, message: "Exam deleted" });
});

module.exports = {
  createStudent,
  createTeacher,
  getStudents,
  getTeachers,
  updateStudent,
  deleteStudent,
  deleteTeacher,
  createClass,
  getClasses,
  updateClass,
  deleteClass,
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  createExam,
  getExams,
  updateExam,
  deleteExam,
};
