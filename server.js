const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const managerRoutes = require("./routes/managerRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const publicRoutes = require("./routes/publicRoutes");
const supportRoutes = require("./routes/supportRoutes");
const couponRoutes = require("./routes/couponRoutes");

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

// --- 1. Zero-Dependency Security Headers ---
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

// --- 2. CORS Configuration ---
const allowedOrigins = [
  "https://hpsolutions.vercel.app",
  "https://hp-frontend-blush.vercel.app",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// --- 3. Body Parsers (Balanced for Base64 Uploads + DoS Protection) ---
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// --- 4. Zero-Dependency NoSQL Injection Sanitizer ---
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) {
    obj.forEach(sanitizeObject);
    return obj;
  }
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
    } else if (typeof obj[key] === "object") {
      sanitizeObject(obj[key]);
    }
  }
  return obj;
};

app.use((req, res, next) => {
  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);
  next();
});

// --- 5. Zero-Dependency Rate Limiter ---
const createRateLimiter = ({ windowMs, max, message }) => {
  const hits = new Map();

  // Periodic cleanup to prevent memory leaks
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(ip);
    }
  }, windowMs);
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const ip = req.ip || req.connection?.remoteAddress || "unknown";
    const now = Date.now();
    const record = hits.get(ip);

    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      const retryAfter = Math.ceil((record.resetAt - now) / 1000);
      res.setHeader("Retry-After", retryAfter);
      return res.status(429).json({ message });
    }

    next();
  };
};

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 25,
  message: "Too many authentication attempts. Please try again after 15 minutes.",
});

// Prevent routine authenticated wishlist/profile calls from exhausting the login brute-force limit
const AUTH_LIMITER_SKIP_PATHS = new Set([
  "/wishlist",
  "/wishlist/toggle",
  "/profile",
]);

const scopedAuthLimiter = (req, res, next) => {
  const cleanPath = req.path.replace(/\/+$/, "") || "/";
  if (AUTH_LIMITER_SKIP_PATHS.has(cleanPath)) {
    return next();
  }
  return authLimiter(req, res, next);
};

const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 300,
  message: "Too many requests from this IP. Please slow down.",
});

app.use("/api", apiLimiter);

// --- 6. Static Uploads (Hardened) ---
app.use(
  "/uploads",
  express.static("uploads", {
    dotfiles: "deny",
    index: false,
    maxAge: "7d",
  })
);

// --- 7. Database Connection ---
mongoose.set("strictQuery", false);
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Atlas connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// --- 8. API Routes ---
app.use("/api/auth", scopedAuthLimiter, authRoutes);

app.use("/api/services", serviceRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/manager", managerRoutes);
app.use("/api/superadmin", superAdminRoutes);

app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/coupons", couponRoutes);

// --- 9. Health Check ---
app.get("/", (req, res) => {
  res.json({
    status: "Running",
    message: "H&P Solutions API is Live 🚀",
    database:
      mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
  });
});

// --- 10. Clean 404 Handler for Unknown API Routes ---
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

// --- 11. Global Error Handler ---
app.use((err, req, res, next) => {
  console.error("🔥 SERVER ERROR:", err.stack || err.message);

  if (err.type === "entity.too.large") {
    return res
      .status(413)
      .json({ message: "Payload too large. Max allowed size is 15MB." });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource ID format" });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: statusCode === 500 ? "Internal Server Error" : err.message,
    ...(process.env.NODE_ENV === "development" && { error: err.message }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server active on port ${PORT}`);
});