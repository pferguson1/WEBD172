const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    school: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
    },
    completed: {
      type: Boolean,
      default: true,
    },
    passwordHash: {
      type: String,
      trim: true,
      select: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
