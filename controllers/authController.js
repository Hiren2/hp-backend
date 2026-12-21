const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const Notification = require("../models/Notification");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// --- Pure-SVG Luxury Obsidian Default Emblem (Replaces Dicebear Cartoons) ---
const getSmartAvatar = (name = "U", role = "user") => {
  const r = String(role || "user").toLowerCase();
  const initial = String(name || "U").trim().charAt(0).toUpperCase() || "U";

  const themes = {
    superadmin: { bg1: "#1C070E", bg2: "#050308", ac1: "#FB7185", ac2: "#E11D48" },
    admin: { bg1: "#06131F", bg2: "#030308", ac1: "#22D3EE", ac2: "#38BDF8" },
    manager: { bg1: "#19071F", bg2: "#05030A", ac1: "#E879F9", ac2: "#A855F7" },
    user: { bg1: "#141008", bg2: "#05050A", ac1: "#FDE047", ac2: "#22D3EE" },
  };

  const t = themes[r] || themes.user;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
        <stop stop-color="${t.bg1}"/>
        <stop offset="1" stop-color="${t.bg2}"/>
      </linearGradient>
      <linearGradient id="ac" x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse">
        <stop stop-color="${t.ac1}"/>
        <stop offset="1" stop-color="${t.ac2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="60" fill="url(#bg)"/>
    <circle cx="60" cy="60" r="54" stroke="url(#ac)" stroke-opacity="0.55" stroke-width="2.5"/>
    <circle cx="60" cy="60" r="46" stroke="url(#ac)" stroke-opacity="0.2" stroke-width="1"/>
    <text x="60" y="74" text-anchor="middle" fill="url(#ac)" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="900">${initial}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const register = async (req, res) => {
  try {
    let { name, email, password, dob } = req.body;

    if (!name || !email || !password || !dob) {
      return res.status(400).json({ message: "All fields required" });
    }

    email = email.toLowerCase().trim();

    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email exists" });

    if (await User.findOne({ name }))
      return res.status(409).json({ message: "Username exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const smartImage = getSmartAvatar(name, "user");

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      dob,
      image: smartImage,
    });

    await AuditLog.create({
      actor: user._id,
      actorRole: user.role,
      action: "USER_REGISTERED",
      target: user._id,
      severity: "info",
    });

    try {
      const systemAdmins = await User.find({ role: { $in: ["admin", "superadmin"] } });
      for (let admin of systemAdmins) {
        await Notification.create({
          user: admin._id,
          title: "New User Registered! 👤",
          message: `${name} (${email}) has just joined the platform.`,
          type: "NEW_USER_REGISTERED",
          isRead: false,
        });
      }
    } catch (notifErr) {
      console.error("Failed to send admin notification for new user:", notifErr);
    }

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        name,
        email,
        role: user.role,
        image: user.image,
        isDemo: Boolean(user.isDemo),
      },
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: "Register failed" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid login" });
    }

    if (user.accountStatus === "suspended") {
      return res.status(403).json({
        message: "Account suspended. Contact administrator.",
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      await AuditLog.create({
        actor: user._id,
        actorRole: user.role,
        action: "FAILED_LOGIN_ATTEMPT",
        target: user._id,
        severity: "warning",
      });

      return res.status(400).json({ message: "Invalid login" });
    }

    user.lastLogin = new Date();

    // Auto-upgrade missing or old Dicebear cartoon avatars to Luxury Obsidian Emblem
    if (!user.image || user.image.includes("api.dicebear.com")) {
      user.image = getSmartAvatar(user.name, user.role);
    }

    await user.save({ validateBeforeSave: false });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    await AuditLog.create({
      actor: user._id,
      actorRole: user.role,
      action: "USER_LOGIN",
      target: user._id,
      severity: "info",
    });

    if (user.role === "superadmin" || user.role === "admin") {
      try {
        await Notification.create({
          user: user._id,
          title: "Security Alert: New Login 🛡️",
          message: `Welcome back! You have successfully logged in with ${user.role} privileges.`,
          type: "SYSTEM_ALERT",
          isRead: false,
        });
      } catch (notifErr) {
        console.error("Login notification failed:", notifErr);
      }
    }

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        isDemo: Boolean(user.isDemo),
      },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Login error" });
  }
};

const verifyDob = async (req, res) => {
  try {
    const { email, dob } = req.body;
    const normalizedEmail = String(email || "").toLowerCase().trim();
    const normalizedDob = String(dob || "").trim();

    if (!normalizedEmail || !normalizedDob) {
      return res.status(400).json({
        message: "Email and date of birth are required",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user || String(user.dob || "").trim() !== normalizedDob) {
      return res.status(400).json({
        message: "Invalid email or DOB",
      });
    }

    if (user.isDemo) {
      return res.status(403).json({
        message: "Password reset is disabled for Sandbox Demo accounts.",
      });
    }

    // Single-use 10-minute reset token bound to current password hash
    const resetToken = jwt.sign(
      { id: user._id.toString(), purpose: "password_reset" },
      `${process.env.JWT_SECRET}:${user.password}`,
      { expiresIn: "10m" }
    );

    res.json({ message: "Verified", resetToken });
  } catch (err) {
    console.error("DOB VERIFY ERROR:", err);
    res.status(500).json({
      message: "Verification failed",
    });
  }
};

const resetPasswordWithDob = async (req, res) => {
  try {
    const { email, newPassword, resetToken } = req.body;
    const normalizedEmail = String(email || "").toLowerCase().trim();

    if (!normalizedEmail || !newPassword || !resetToken) {
      return res.status(400).json({
        message: "Invalid or expired reset session. Please verify your identity again.",
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset session. Please verify your identity again.",
      });
    }

    if (user.isDemo) {
      return res.status(403).json({
        message: "Password reset is disabled for Sandbox Demo accounts.",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(
        resetToken,
        `${process.env.JWT_SECRET}:${user.password}`
      );
    } catch {
      return res.status(401).json({
        message: "Reset session expired or already used. Please verify your DOB again.",
      });
    }

    if (
      decoded.purpose !== "password_reset" ||
      decoded.id !== user._id.toString()
    ) {
      return res.status(401).json({
        message: "Invalid reset token. Please verify your DOB again.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save({ validateBeforeSave: false });

    await AuditLog.create({
      actor: user._id,
      actorRole: user.role,
      action: "PASSWORD_RESET",
      target: user._id,
      severity: "warning",
    });

    res.json({ message: "Password updated" });
  } catch (err) {
    console.error("RESET PASSWORD ERROR:", err);
    res.status(500).json({
      message: "Password reset failed",
    });
  }
};

const getWishlist = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    const user = await User.findById(req.user._id).populate("wishlist");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user.wishlist);
  } catch (err) {
    console.error("GET WISHLIST ERROR:", err);
    res.status(500).json({ message: "Failed to fetch wishlist" });
  }
};

const toggleWishlist = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    const { serviceId } = req.body;
    if (!serviceId) return res.status(400).json({ message: "Service ID is required" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isLiked = user.wishlist.includes(serviceId);

    if (isLiked) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== serviceId.toString());
    } else {
      user.wishlist.push(serviceId);
    }

    await user.save({ validateBeforeSave: false });

    res.json({
      message: isLiked ? "Removed from wishlist" : "Added to wishlist",
      wishlist: user.wishlist,
    });
  } catch (err) {
    console.error("TOGGLE WISHLIST ERROR:", err);
    res.status(500).json({ message: "Failed to update wishlist" });
  }
};

const updateProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    const { name, image } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    if (image !== undefined) user.image = image;

    await user.save({ validateBeforeSave: false });

    res.json({
      message: "Profile updated successfully in DB",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        isDemo: Boolean(user.isDemo),
      },
    });
  } catch (err) {
    console.error("UPDATE PROFILE ERROR:", err);
    res.status(500).json({ message: "Failed to update profile in database" });
  }
};

const changePassword = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    if (req.user.role === "user") {
      return res.status(403).json({
        message: "Users must use the 'Forgot Password' link on the login page.",
      });
    }

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please provide both current and new passwords",
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      return res.status(400).json({ message: "Incorrect current password" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save({ validateBeforeSave: false });

    try {
      await AuditLog.create({
        actor: user._id,
        actorRole: user.role,
        action: "PASSWORD_CHANGED",
        target: user._id,
        severity: "info",
        details: `${user.role} updated their account security credentials.`,
      });
    } catch (logErr) {
      console.error("Audit log error ignored:", logErr.message);
    }

    res.json({ message: "Password updated successfully! 🚀" });
  } catch (err) {
    console.error("CHANGE PASSWORD ERROR:", err);
    res.status(500).json({ message: "Failed to update password" });
  }
};

module.exports = {
  register,
  login,
  verifyDob,
  resetPasswordWithDob,
  getWishlist,
  toggleWishlist,
  updateProfile,
  changePassword,
};