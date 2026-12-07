const errorHandler = (error, req, res, next) => {
  // Log error details internally (never expose to client)
  console.error("Error occurred:", {
    name: error.name,
    code: error.code,
    statusCode: error.statusCode,
    message: error.message,
    timestamp: new Date().toISOString(),
  });

  // Mongoose duplicate key error (but don't expose which field)
  if (error.code === 11000) {
    return res.status(400).json({ message: "Invalid request" });
  }

  // Mongoose validation error (but don't expose validation details)
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Invalid request" });
  }

  // JWT errors (generic message)
  if (error.name === "JsonWebTokenError") {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (error.name === "TokenExpiredError") {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // CORS error handling (but don't expose the reason)
  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Forbidden" });
  }

  // Default error - never expose error details or stack traces
  res.status(500).json({ message: "Internal server error" });
};

module.exports = errorHandler;
