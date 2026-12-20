const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    courseName: {
      type: String,
      required: [true, "courseName is required"],
      trim: true,
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    instructor: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
    },
    semester: {
      type: String,
      default: "Fall 2026",
      trim: true,
    },
  },
  { timestamps: true },
);
const Course = mongoose.model("Course", courseSchema);
module.exports = Course;