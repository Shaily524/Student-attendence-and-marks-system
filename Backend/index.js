const path = require("path");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db.js");
const { notFound, errorHandler } = require("./middleware/errorMiddleware.js");

const authRoutes = require("./routes/authRoutes.js");
const adminRoutes = require("./routes/adminRoutes.js");
const teacherRoutes = require("./routes/teacherRoutes.js");
const studentRoutes = require("./routes/studentRoutes.js");
const attendanceRoutes = require("./routes/attendanceRoutes.js");
const marksRoutes = require("./routes/marksRoutes.js");

const app = express();
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
  })
);

// app.get("/", (req, res) => {
//   res.json({
//     success: true,
//     message: "Student Attendance and Marks API is running",
//   });
// });
app.use((req,res,next)=>{
  next();
  console.log("Request received:", req.method, req.url);
})
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/teacher", teacherRoutes);
app.use("/api/v1/student", studentRoutes);
app.use("/api/v1/attendance", attendanceRoutes);
app.use("/api/v1/marks", marksRoutes);
let frontendDistPath = path.join(__dirname, "../myapp/dist");
let frontendIndexPath = path.resolve(__dirname, "../myapp/dist/index.html");
console.log(frontendDistPath, frontendIndexPath)
app.use(express.static(frontendDistPath));
app.get("/{*splat}", (req, res) => {
  res.sendFile(frontendIndexPath)
})

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 8000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });
