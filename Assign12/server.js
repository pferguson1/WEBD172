require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const https = require("https");
const http = require("http");
const fs = require("fs");

// This creates safer http headers. Ensures the header is POST.
const helmet = require("helmet");
const cors = require("cors"); // Sender is who we expect it to be.
const { body, validationResult } = require("express-validator");

const User = require("./models/User");
const authenticateToken = require("./middleware/authenticateToken");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const NODE_ENV = process.env.NODE_ENV || "development";
const PORT = NODE_ENV === "production" ? process.env.PORT || 443 : 3000;
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || "1h";

// Define allowed origins for CORS
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// Configure Helmet with comprehensive security headers
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      childSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  dnsPrefetchControl: { allow: false },
  frameguard: { action: "deny" },
  hsts: {
    maxAge: 31536000, // 1 year in seconds
    includeSubDomains: true,
    preload: true,
  },
  noSniff: true,
  permittedCrossDomainPolicies: { permittedPolicies: "none" },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  xssFilter: true,
};

app.use(helmet(helmetOptions));
app.use(cors(corsOptions));
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Middleware to reject unexpected fields in request body
const validateBodyFields = (expectedFields) => {
  return (req, res, next) => {
    const receivedFields = Object.keys(req.body || {});
    const unexpectedFields = receivedFields.filter(
      (field) => !expectedFields.includes(field),
    );

    if (unexpectedFields.length > 0) {
      return res.status(400).json({
        message: `Unexpected field(s): ${unexpectedFields.join(", ")}`,
      });
    }

    next();
  };
};

// Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/authDemo")
  .then(() => console.log("Connected to MongoDB - authDemo database"))
  .catch((error) => console.log("MongoDB connection error:", error));

app.get("/", (req, res) => {
  res.send("WEBD 172 Week 12 Secure Express API Demo");
});

/**
 * API Rules and Endpoints:
 * - All endpoints validate input using express-validator
 * - Passwords are hashed with bcrypt for security
 * - JWT tokens are issued upon successful login
 * - Protected endpoints require valid JWT authentication
 * - All responses follow standard JSON format
 */
app.post(
  "/api/register",
  validateBodyFields(["name", "email", "password"]),
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").trim().isEmail().withMessage("A valid email is required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password } = req.body;
      // NoSQL Injection Prevention: Sanitize inputs and ensure string types
      const normalizedEmail = String(email).trim().toLowerCase();
      const sanitizedName = String(name).trim();

      console.log("Attempting to register user:", normalizedEmail);

      // Prevent NoSQL injection by using explicit equality operator
      const existingUser = await User.findOne({
        email: { $eq: normalizedEmail },
      });

      if (existingUser) {
        console.log("User already exists:", normalizedEmail);
        return res
          .status(400)
          .json({ message: "Registration failed. Please try again." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await User.create({
        name: sanitizedName,
        email: normalizedEmail,
        password: hashedPassword,
      });

      console.log("User registered successfully");
      res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
      console.error("Registration error (details logged internally)");
      next(error);
    }
  },
);

// Rules for api login endpoint. Validates email and password. If valid, checks if user exists and password matches. If successful, generates JWT token and returns it in response.

app.post(
  "/api/login",
  validateBodyFields(["email", "password"]),
  [
    body("email").trim().isEmail().withMessage("A valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;
      // NoSQL Injection Prevention: Sanitize inputs and ensure string types
      const normalizedEmail = String(email).trim().toLowerCase();
      console.log("Login attempt for email:", normalizedEmail);

      // Prevent NoSQL injection by using explicit equality operator
      const user = await User.findOne({ email: { $eq: normalizedEmail } });

      if (!user) {
        console.log("User not found for email:", normalizedEmail);
        return res.status(401).json({ message: "Authentication failed" });
      }

      console.log("User found, checking password...");
      const passwordMatches = await bcrypt.compare(password, user.password);

      if (!passwordMatches) {
        console.log("Password mismatch for user:", normalizedEmail);
        return res.status(401).json({ message: "Authentication failed" });
      }

      console.log("Login successful for user:", normalizedEmail);

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: JWT_EXPIRATION,
      });

      res.json({ message: "Login successful", token });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * Protected Profile Route
 * - Requires valid JWT token
 * - Verifies user owns the resource before returning data
 * - Returns user profile excluding password
 */
app.get("/api/profile", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // NoSQL Injection Prevention: Validate userId is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify resource ownership: User can only access their own profile
    console.log(`User ${userId} requesting their profile`);

    const user = await User.findById(userId).select("-password");

    if (!user) {
      console.log(`User not found: ${userId}`);
      return res.status(404).json({ message: "User not found" });
    }

    // Authorization check: Ensure the requested resource belongs to the authenticated user
    if (user._id.toString() !== userId.toString()) {
      console.warn(
        `Unauthorized access attempt: User ${userId} trying to access ${user._id}`,
      );
      return res.status(403).json({ message: "Forbidden" });
    }

    console.log(`Profile retrieved successfully for user: ${userId}`);
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Error handling middleware
app.use(errorHandler);

// Start the server
const startServer = () => {
  if (NODE_ENV === "production") {
    // HTTPS for production
    const certPath = process.env.SSL_CERT_PATH;
    const keyPath = process.env.SSL_KEY_PATH;

    if (!certPath || !keyPath) {
      console.error(
        "Error: SSL_CERT_PATH and SSL_KEY_PATH must be set in production",
      );
      process.exit(1);
    }

    if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
      console.error(
        "Error: SSL certificate or key file not found at specified paths",
      );
      process.exit(1);
    }

    const httpsOptions = {
      cert: fs.readFileSync(certPath),
      key: fs.readFileSync(keyPath),
    };

    https.createServer(httpsOptions, app).listen(PORT, () => {
      console.log(`Secure server running at https://localhost:${PORT}`);
    });
  } else {
    // HTTP for development
    http.createServer(app).listen(PORT, () => {
      console.log(`Development server running at http://localhost:${PORT}`);
    });
  }
};

startServer();
