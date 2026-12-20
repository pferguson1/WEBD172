const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

const isStrongPassword = (password) =>
  typeof password === "string" &&
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

router.get("/", async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id." });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(user);
  } catch (error) {
    res.status(400).json({ message: "Invalid user id." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, school, completed } = req.body;

    if (!name || !email || !school?.name) {
      return res.status(400).json({
        message: "name, email, and school.name are required.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required." });
    }

    const newUser = await User.create({
      name,
      email,
      school: { name: school.name },
      completed: Boolean(completed),
    });

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ message: "Failed to create user." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id." });
    }

    const updates = req.body;

    if (updates.email && !isValidEmail(updates.email)) {
      return res.status(400).json({ message: "A valid email is required." });
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: "Failed to update user." });
  }
});

router.patch("/:id/password", authenticateToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id." });
    }

    const { password } = req.body;

    if (!password || typeof password !== "string") {
      return res.status(400).json({ message: "password is required." });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message:
          "password must be at least 8 characters and include uppercase, lowercase, number, and symbol.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { passwordHash },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({ message: "User password updated.", userId: updatedUser._id });
  } catch (error) {
    res.status(400).json({ message: "Failed to update user password." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id." });
    }

    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({ message: "User deleted." });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete user." });
  }
});

module.exports = router;
