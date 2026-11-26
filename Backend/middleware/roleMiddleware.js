function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "You do not have permission" });
    }
    next();
  };
}
module.exports = authorize;

// const mongoose = require("mongoose");

// const attendanceSchema = new mongoose.Schema({
//   class: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
//   subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
//   date: { type: Date, required: true },
//   markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   records: [{
//     student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
//     status: { type: String, enum: ["present", "absent", "late"], default: "present" }
//   }]
// }, { timestamps: true });

// attendanceSchema.index({ class: 1, subject: 1, date: 1 }, { unique: true });

// module.exports = mongoose.model("Attendance", attendanceSchema);
