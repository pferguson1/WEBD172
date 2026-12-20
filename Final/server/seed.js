require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("./models/Course");

const courses = [
  {
    id: 1,
    courseName: "Web Client Scripting",
    courseCode: "Web 172",
    instructor: { name: "Professor Smith" },
  },
  {
    id: 2,
    courseName: "JavaScript for Web Development",
    courseCode: "Web 172",
    instructor: { name: "Professor Rivera" },
  },
  {
    id: 3,
    courseName: "Responsive Web Design",
    courseCode: "Web 172",
    instructor: { name: "Professor Lee" },
  },
];

async function seed() {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/webd172_portal",
    );
    await Course.deleteMany({});
    await Course.insertMany(courses);
    console.log("Database seeded successfully");
    await mongoose.connection.close();
  } catch (error) {
    console.error("Seeding error:", error);
  }
}
seed();
