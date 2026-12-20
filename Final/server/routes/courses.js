const express = require("express");
const Course = require("../models/Course");
const mongoose = require("mongoose");


const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch courses." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    res.json(course);
  } catch (error) {
    res.status(400).json({ message: "Invalid course id." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { courseName, courseCode, instructor, semester } = req.body;

    if (!courseName) {
      return res.status(400).json({
        message: "courseName is required",
      });
    }

    if (!courseCode) {
      return res.status(400).json({
        message: "courseCode is required",
      });
    }

    if (!instructor?.name) {
      return res.status(400).json({
        message: "instructor.name is required",
      });
    }

    const newCourse = await Course.create({
      courseName,
      courseCode,
      instructor: { name: instructor.name },
      semester,
    });

    res.status(201).json(newCourse);
  } catch (error) {
    res.status(500).json({ message: "Failed to create course." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updates = req.body;

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedCourse) {
      return res.status(404).json({ message: "Course not found." });
    }

    res.json(updatedCourse);
  } catch (error) {
    res.status(400).json({ message: "Failed to update course." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedCourse = await Course.findByIdAndDelete(req.params.id);

    if (!deletedCourse) {
      return res.status(404).json({ message: "Course not found." });
    }

    res.json({ message: "Course deleted." });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete course." });
  }
});

module.exports = router;
