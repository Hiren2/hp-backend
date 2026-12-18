const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

const BLOCKED_STATUSES = ["suspended", "blocked", "deactivated"];

const authenticate = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1]?.trim();
    }

    if (!token || token === "null" || token === "undefined") {
      return res
        .status(401)
        .json({ message: "No token, authentication denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const status = String(user.accountStatus || "").toLowerCase();
    if (BLOCKED_STATUSES.includes(status)) {
      return res.status(403).json({
        message: "Account suspended. Contact administrator.",
      });
    }

    req.user = user;

    // --- SANDBOX / DEMO PROTECTION LAYER ---
    if (req.user.isDemo) {
      const url = String(req.originalUrl || "").toLowerCase();
      const method = req.method.toUpperCase();

      // Allow AI chatbot endpoints freely
      const isBotRoute =
        url.includes("/chat") ||
        url.includes("/bot") ||
        url.includes("/gemini");

      if (!isBotRoute) {
        // 1. Block all DELETE operations to prevent data wipes
        if (method === "DELETE") {
          return res.status(403).json({
            message: "Sandbox Mode Active: Deletion is locked in demo mode.",
          });
        }

        // 2. Prevent demo visitors from hijacking demo account credentials or mutating roles/suspensions
        const isSensitiveAccountMutation =
          ["POST", "PUT", "PATCH"].includes(method) &&
          (url.includes("change-password") ||
            url.includes("reset-password") ||
            url.includes("manage-roles") ||
            url.includes("/role") ||
            url.includes("/suspend"));

        if (isSensitiveAccountMutation) {
          return res.status(403).json({
            message:
              "Sandbox Mode Active: Credential & privilege mutations are locked in demo mode.",
          });
        }
      }
    }

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err.message);
    const message =
      err.name === "TokenExpiredError"
        ? "Session expired. Please login again."
        : "Token invalid";
    res.status(401).json({ message });
  }
};

const authorizeRoles = (...roles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!roles.includes(req.user.role)) {
        try {
          await AuditLog.create({
            actor: req.user._id,
            actorRole: req.user.role,
            action: "UNAUTHORIZED_ACCESS_ATTEMPT",
            target: "ProtectedRoute",
            severity: "warning",
            meta: {
              message: `Blocked ${req.method} ${req.originalUrl} (required: ${roles.join(", ")})`,
              from: req.user.role,
              to: roles.join("/"),
            },
          });
        } catch (logErr) {
          console.error("AUDIT LOG FAILED:", logErr.message);
        }

        return res.status(403).json({
          message: "Access denied. Insufficient permissions.",
        });
      }

      next();
    } catch (err) {
      console.error("ROLE AUTH ERROR:", err.message);
      res.status(500).json({ message: "Authorization error" });
    }
  };
};

module.exports = {
  authenticate,
  protect: authenticate,
  authorizeRoles,
};