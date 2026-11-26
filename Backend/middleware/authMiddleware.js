
const jwt = require("jsonwebtoken");
const User = require("../models/User.js");
const asyncHandler = require("../utils/asyncHandler.js");


const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Please log in first",
    });
  }

  const token = header.split(" ")[1];
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  const user = await User.findById(decoded.id).select("-password");

  if (!user || !user.isActive) {
    return res.status(401).json({
      success: false,
      message: "User account not found or inactive",
    });
  }

  req.user = user;
  next();
});

module.exports = protect;
