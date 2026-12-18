const express = require("express");
const router = express.Router();
const {
  register,
  login,
  verifyDob,
  resetPasswordWithDob,
  getWishlist,
  toggleWishlist,
  updateProfile,
  changePassword,
} = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");

// Strip privileged fields to prevent mass-assignment attacks
const stripPrivilegedFields = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    delete req.body.role;
    delete req.body.accountStatus;
    delete req.body.isDemo;
    delete req.body.isVerified;
    delete req.body._id;
    delete req.body.__v;
  }
  next();
};

// Normalize email & prevent bcrypt CPU DoS via oversized password strings
const sanitizeAuthInput = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    if (typeof req.body.email === "string") {
      req.body.email = req.body.email.trim().toLowerCase();
    }

    const pwFields = ["password", "newPassword", "oldPassword", "currentPassword"];
    for (const field of pwFields) {
      if (typeof req.body[field] === "string" && req.body[field].length > 128) {
        return res.status(400).json({
          message: "Password length exceeds maximum allowed limit (128 characters).",
        });
      }
    }
  }
  next();
};

// Tighter zero-dependency rate limiter specifically for DOB recovery endpoints
const recoveryHits = new Map();
const RECOVERY_WINDOW_MS = 15 * 60 * 1000;
const RECOVERY_MAX = 10;

const recoveryCleanup = setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of recoveryHits.entries()) {
    if (now > entry.resetAt) recoveryHits.delete(ip);
  }
}, RECOVERY_WINDOW_MS);
if (recoveryCleanup.unref) recoveryCleanup.unref();

const recoveryLimiter = (req, res, next) => {
  const ip = req.ip || req.connection?.remoteAddress || "unknown";
  const now = Date.now();
  const record = recoveryHits.get(ip);

  if (!record || now > record.resetAt) {
    recoveryHits.set(ip, { count: 1, resetAt: now + RECOVERY_WINDOW_MS });
    return next();
  }

  record.count += 1;
  if (record.count > RECOVERY_MAX) {
    return res.status(429).json({
      message: "Too many password recovery attempts. Please wait 15 minutes.",
    });
  }

  next();
};

// Public Auth Routes
router.post("/register", stripPrivilegedFields, sanitizeAuthInput, register);
router.post("/login", sanitizeAuthInput, login);
router.post("/verify-dob", recoveryLimiter, sanitizeAuthInput, verifyDob);
router.post(
  "/reset-password",
  recoveryLimiter,
  sanitizeAuthInput,
  resetPasswordWithDob
);

// Protected User Routes
router.get("/wishlist", authenticate, getWishlist);
router.put("/wishlist/toggle", authenticate, toggleWishlist);
router.put("/profile", authenticate, stripPrivilegedFields, sanitizeAuthInput, updateProfile);
router.put("/change-password", authenticate, sanitizeAuthInput, changePassword);

module.exports = router;