const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const c = require("../controllers/adminController");
const reports = require("../controllers/reportController");

router.use(protect, authorize("admin"));
router.route("/students").post(c.createStudent).get(c.getStudents);
router.route("/students/:id").put(c.updateStudent).delete(c.deleteStudent);
router.route("/teachers").post(c.createTeacher).get(c.getTeachers);
router.delete("/teachers/:id", c.deleteTeacher);
router.route("/classes").post(c.createClass).get(c.getClasses);
router.route("/classes/:id").put(c.updateClass).delete(c.deleteClass);
router.route("/subjects").post(c.createSubject).get(c.getSubjects);
router.route("/subjects/:id").put(c.updateSubject).delete(c.deleteSubject);
router.route("/exams").post(c.createExam).get(c.getExams);
router.route("/exams/:id").put(c.updateExam).delete(c.deleteExam);
router.get("/dashboard", reports.getDashboardSummary);
router.get("/defaulters", reports.getDefaulters);

module.exports = router;