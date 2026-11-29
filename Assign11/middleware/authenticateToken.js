const jwt = require("jsonwebtoken");

// Middleware function to authenticate JWT tokens.Used to protect routes that require authentication. It checks for the presence of a token in the Authorization header, verifies its validity, and attaches the decoded user information to the request object for further processing.
const authenticateToken = (req, res, next) => {
  const authorationHeader = req.headers["authorization"];

  if (!authorationHeader) {
    return res.status(401).json({
      message: "Access denied. No token provided.",
    });
  }

  // Check if the token is in the correct format (Bearer <token>). If not, return a 401 Unauthorized response.

  const parts = authorationHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({
      message: "Access denied. Invalid token format.",
    });
  }

  // Verify the token using the secret key stored in an environment variable. If the token is valid, attach the decoded user information to the request object and call the next middleware function. If the token is invalid or expired, return a 403 Forbidden response.

  const token = parts[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) {
        return res.sendStatus(403);
      }
      req.user = user;
      next();
    });
  } catch (err) {
    return res.status(403).json({
      message: "Access denied. Invalid token.",
    });
  }
};

module.exports = { authenticateToken };
