const jwt = require("jsonwebtoken");

const getJwtSecret = () => process.env.JWT_SECRET || "secretKey";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.header("Authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return res.status(401).json({
        message: "Access Denied",
      });
    }

    const verified = jwt.verify(token, getJwtSecret());

    req.user = verified;
    next();
  } catch (error) {
    res.status(401).json({
      message: "Invalid Token",
    });
  }
};

module.exports = authMiddleware;
