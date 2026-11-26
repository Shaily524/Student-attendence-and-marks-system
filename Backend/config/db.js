const mongoose = require("mongoose");
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGOURL;

    if (!mongoURI) {
      throw new Error("MONGOURL is missing in .env file");
    }

    await mongoose.connect(mongoURI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

module.exports = connectDB;



// import mongoose from "mongoose";

// async function connectDB() {
//   if (!process.env.MONGO_URI) {
//     throw new Error("MONGO_URI is missing in the .env file");
//   }

//   await mongoose.connect(process.env.MONGO_URI);
//   console.log("MongoDB connected");
// }

// export default connectDB;
