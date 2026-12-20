const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const { authenticate } = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const superAdminMiddleware = require("../middleware/superAdminMiddleware");

const {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAuditLogs,
  resetDemoSandbox
} = require("../controllers/adminController");

const { getAllOrders } = require("../controllers/orderController");

const ALLOWED_ROLES = ["user", "manager", "admin", "superadmin"];

// Validate MongoDB ObjectId on :id routes
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID format" });
  }
  next();
};

// Prevent self-demotion / self-suspension
const preventSelfMutation = (req, res, next) => {
  if (req.user && String(req.user._id) === String(req.params.id)) {
    return res.status(400).json({
      message: "You cannot modify your own role or account status."
    });
  }
  next();
};

// Prevent privilege escalation on role updates
const guardRoleUpdate = (req, res, next) => {
  if (!req.body || typeof req.body.role !== "string") {
    return res.status(400).json({ message: "Valid target role is required." });
  }

  const targetRole = req.body.role.trim().toLowerCase();
  if (!ALLOWED_ROLES.includes(targetRole)) {
    return res.status(400).json({ message: "Invalid role specified." });
  }

  // Only SuperAdmin can assign admin or superadmin privileges
  if (
    (targetRole === "admin" || targetRole === "superadmin") &&
    req.user.role !== "superadmin"
  ) {
    return res.status(403).json({
      message: "Only SuperAdmin can assign Admin or SuperAdmin roles."
    });
  }

  req.body.role = targetRole;
  next();
};

// Protected health check for admin routes
router.get("/ping", authenticate, adminMiddleware, (req, res) => {
  res.json({ status: "ok", message: "ADMIN ROUTE WORKING" });
});

router.get("/stats", authenticate, adminMiddleware, getAdminStats);

router.get("/users", authenticate, adminMiddleware, getAllUsers);

router.put(
  "/users/:id/role",
  authenticate,
  adminMiddleware,
  validateObjectId,
  preventSelfMutation,
  guardRoleUpdate,
  updateUserRole
);

router.put(
  "/users/:id/status",
  authenticate,
  adminMiddleware,
  validateObjectId,
  preventSelfMutation,
  updateUserStatus
);

router.get("/orders", authenticate, adminMiddleware, getAllOrders);

router.get("/audit-logs", authenticate, superAdminMiddleware, getAuditLogs);

// 1-Click Auto-Healing Demo Sandbox Reset (SuperAdmin Only, Strictly isDemo Isolated)
router.post(
  "/sandbox/reset",
  authenticate,
  superAdminMiddleware,
  resetDemoSandbox
);

module.exports = router;