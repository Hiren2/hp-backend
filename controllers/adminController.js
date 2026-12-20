const User = require("../models/User");
const Order = require("../models/Order");
const Service = require("../models/Service");
const AuditLog = require("../models/AuditLog");
const Notification = require("../models/Notification");

exports.getAdminStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 🔥 100% ISOLATION FIREWALL
    let userQuery = {};
    let orderQuery = {};

    if (req.user && req.user.isDemo) {
      userQuery.isDemo = true;
      const demoUsers = await User.find({ isDemo: true }).select("_id");
      orderQuery.user = { $in: demoUsers.map((u) => u._id) };
    } else {
      userQuery.isDemo = { $ne: true };
      const realUsers = await User.find({ isDemo: { $ne: true } }).select("_id");
      orderQuery.user = { $in: realUsers.map((u) => u._id) };
    }

    const [
      totalUsers,
      totalServices,
      totalOrders,
      pendingOrders,
      approvedOrders,
      rejectedOrders,
      completedOrders,
      todayOrders,
      processingOrders,
      shippedOrders
    ] = await Promise.all([
      User.countDocuments(userQuery),
      Service.countDocuments({
        $or: [{ isActive: true }, { isActive: { $exists: false } }]
      }),
      Order.countDocuments(orderQuery),
      Order.countDocuments({ ...orderQuery, status: "Pending" }),
      Order.countDocuments({ ...orderQuery, status: "Approved" }),
      Order.countDocuments({ ...orderQuery, status: "Rejected" }),
      Order.countDocuments({ ...orderQuery, status: "Completed" }),
      Order.countDocuments({ ...orderQuery, createdAt: { $gte: today } }),
      Order.countDocuments({ ...orderQuery, status: "Processing" }),
      Order.countDocuments({ ...orderQuery, status: "Shipped" })
    ]);

    const monthlyOrders = await Order.aggregate([
      { $match: orderQuery },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topServices = await Order.aggregate([
      { $match: orderQuery },
      {
        $group: {
          _id: "$service",
          orders: { $sum: 1 }
        }
      },
      { $sort: { orders: -1 } },
      { $limit: 5 }
    ]);

    const populatedTopServices = await Service.populate(topServices, {
      path: "_id",
      select: "name category price"
    });

    const managerPerformance = await Order.aggregate([
      { $match: { ...orderQuery, processedBy: { $ne: null } } },
      {
        $group: {
          _id: "$processedBy",
          processedOrders: { $sum: 1 }
        }
      },
      { $sort: { processedOrders: -1 } }
    ]);

    res.json({
      totalUsers,
      totalServices,
      totalOrders,
      pendingOrders,
      approvedOrders,
      rejectedOrders,
      completedOrders,
      todayOrders,
      processingOrders,
      shippedOrders,
      analytics: {
        monthlyOrders,
        topServices: populatedTopServices,
        managerPerformance
      }
    });
  } catch (err) {
    console.error("ADMIN ANALYTICS ERROR:", err);
    res.status(500).json({ message: "Failed to load admin analytics" });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const query =
      req.user && req.user.isDemo ? { isDemo: true } : { isDemo: { $ne: true } };
    const users = await User.find(query).select(
      "name email role totalOrders createdAt lastLogin dob accountStatus isDemo"
    );

    res.json(users);
  } catch (err) {
    console.error("GET USERS ERROR:", err);
    res.status(500).json({ message: "Failed to load users" });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ["user", "manager", "admin", "superadmin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role value" });
    }

    if (!req.user) {
      return res.status(401).json({ message: "Auth missing" });
    }

    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔥 CROSS-UNIVERSE BLOCK
    if (req.user.isDemo && !user.isDemo) {
      return res
        .status(403)
        .json({ message: "Sandbox Mode: You cannot modify real user accounts." });
    }
    if (!req.user.isDemo && user.isDemo) {
      return res
        .status(403)
        .json({ message: "You cannot modify demo accounts from real dashboard." });
    }

    if (user.role === "superadmin") {
      return res.status(403).json({ message: "Super Admin role is protected" });
    }

    const oldRole = user.role;

    if (oldRole === role) {
      return res.status(400).json({ message: "User already has this role" });
    }

    user.role = role;
    await user.save({ validateBeforeSave: false });

    await AuditLog.create({
      actor: req.user._id,
      actorRole: req.user.role,
      action: "ROLE_CHANGED",
      target: "User",
      targetId: user._id,
      meta: {
        from: oldRole,
        to: role,
        message: `Role upgraded to ${role.toUpperCase()}`
      },
      severity: "warning"
    });

    try {
      const adminQuery = req.user.isDemo
        ? { role: { $in: ["admin", "superadmin"] }, isDemo: true }
        : { role: { $in: ["admin", "superadmin"] }, isDemo: { $ne: true } };
      const systemAdmins = await User.find(adminQuery);

      for (let admin of systemAdmins) {
        if (admin._id.toString() !== req.user._id.toString()) {
          await Notification.create({
            user: admin._id,
            title: "Access Control Update 🔐",
            message: `Admin ${req.user.email} changed ${user.name}'s role from ${oldRole} to ${role}.`,
            type: "SYSTEM_ALERT",
            isRead: false
          });
        }
      }
    } catch (notifErr) {
      console.error("Failed to notify admins of role change:", notifErr);
    }

    res.json({ message: "User role updated successfully" });
  } catch (err) {
    console.error("UPDATE ROLE ERROR:", err);
    res.status(500).json({ message: "Failed to update role" });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "Auth missing" });
    }

    if (req.user._id.toString() === req.params.id) {
      return res
        .status(400)
        .json({ message: "You cannot suspend your own account" });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔥 CROSS-UNIVERSE BLOCK
    if (req.user.isDemo && !user.isDemo) {
      return res
        .status(403)
        .json({ message: "Sandbox Mode: You cannot modify real user accounts." });
    }
    if (!req.user.isDemo && user.isDemo) {
      return res
        .status(403)
        .json({ message: "You cannot modify demo accounts from real dashboard." });
    }

    if (user.role === "superadmin") {
      return res.status(403).json({ message: "Cannot modify superadmin status" });
    }

    user.accountStatus = status;
    await user.save({ validateBeforeSave: false });

    await AuditLog.create({
      actor: req.user._id,
      actorRole: req.user.role,
      action: status === "suspended" ? "USER_SUSPENDED" : "USER_REACTIVATED",
      target: "User",
      targetId: user._id,
      meta: {
        message: `Account forced into ${status.toUpperCase()} state by Admin`
      },
      severity: status === "suspended" ? "critical" : "info"
    });

    try {
      const adminQuery = req.user.isDemo
        ? { role: { $in: ["admin", "superadmin"] }, isDemo: true }
        : { role: { $in: ["admin", "superadmin"] }, isDemo: { $ne: true } };
      const systemAdmins = await User.find(adminQuery);

      for (let admin of systemAdmins) {
        if (admin._id.toString() !== req.user._id.toString()) {
          await Notification.create({
            user: admin._id,
            title:
              status === "suspended"
                ? "Security Action: User Suspended ⛔"
                : "Security Action: User Reactivated 🟢",
            message: `Admin ${req.user.email} has ${status} the account of ${user.name} (${user.email}).`,
            type: "SYSTEM_ALERT",
            isRead: false
          });
        }
      }
    } catch (notifErr) {
      console.error("Failed to notify admins of user status change:", notifErr);
    }

    res.json({ message: `Account ${status} successfully`, user });
  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err);
    res.status(500).json({ message: "Failed to update account status" });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.isDemo) {
      const demoUsers = await User.find({ isDemo: true }).select("_id");
      query = { actor: { $in: demoUsers.map((u) => u._id) } };
    } else {
      const realUsers = await User.find({ isDemo: { $ne: true } }).select("_id");
      query = { actor: { $in: realUsers.map((u) => u._id) } };
    }

    const logs = await AuditLog.find(query)
      .populate("actor", "name email role")
      .sort({ createdAt: -1 })
      .limit(300);

    res.json(logs);
  } catch (err) {
    console.error("AUDIT LOG ERROR:", err);
    res.status(500).json({ message: "Failed to load audit logs" });
  }
};

// 🔥 AUTO-HEALING 1-CLICK DEMO SANDBOX RESET (Strictly isolated to isDemo: true)
exports.resetDemoSandbox = async (req, res) => {
  try {
    const demoUsers = await User.find({ isDemo: true });
    if (!demoUsers.length) {
      return res.status(404).json({
        message: "No demo sandbox accounts found to reset."
      });
    }

    const demoUserIds = demoUsers.map((u) => u._id);

    // 1. Wipe ONLY demo universe orders, notifications, and audit logs
    const [deletedOrders, deletedNotifs, deletedLogs] = await Promise.all([
      Order.deleteMany({ user: { $in: demoUserIds } }),
      Notification.deleteMany({ user: { $in: demoUserIds } }),
      AuditLog.deleteMany({ actor: { $in: demoUserIds } })
    ]);

    // 2. Restore all demo accounts to clean active state
    await User.updateMany(
      { _id: { $in: demoUserIds } },
      { $set: { accountStatus: "active", totalOrders: 0 } }
    );

    // 3. Re-seed 3 realistic demo pipeline orders (Pending, Processing, Completed)
    const demoClient = demoUsers.find((u) => u.role === "user");
    const demoManager = demoUsers.find((u) => u.role === "manager");
    const activeServices = await Service.find({
      $or: [{ isActive: true }, { isActive: { $exists: false } }]
    }).limit(3);

    let seededCount = 0;

    if (demoClient && activeServices.length > 0) {
      const now = Date.now();
      const sampleConfigs = [
        {
          service: activeServices[0],
          status: "Pending",
          priority: "High",
          offsetMs: 2 * 60 * 60 * 1000 // 2 hrs ago
        },
        {
          service: activeServices[1] || activeServices[0],
          status: "Processing",
          priority: "Medium",
          processedBy: demoManager?._id || null,
          offsetMs: 26 * 60 * 60 * 1000 // 1 day ago
        },
        {
          service: activeServices[2] || activeServices[0],
          status: "Completed",
          priority: "Low",
          processedBy: demoManager?._id || null,
          completedAt: new Date(now - 12 * 60 * 60 * 1000),
          offsetMs: 52 * 60 * 60 * 1000 // 2 days ago
        }
      ];

      for (let i = 0; i < sampleConfigs.length; i++) {
        const cfg = sampleConfigs[i];
        const basePrice = Number(cfg.service.price || cfg.service.basePrice) || 1499;
        const taxAmount = Math.round(basePrice * 0.18);
        const deliveryCharge = basePrice > 1000 ? 0 : 49;
        const totalAmount = basePrice + taxAmount + deliveryCharge;

        await Order.create({
          user: demoClient._id,
          service: cfg.service._id,
          status: cfg.status,
          paymentMethod: "Online",
          paymentStatus: "Paid",
          transactionId: `TXN_DEMO_${Date.now().toString().slice(-4)}${i + 1}`,
          priority: cfg.priority,
          processedBy: cfg.processedBy || undefined,
          processedAt: cfg.processedBy ? new Date(now - cfg.offsetMs / 2) : undefined,
          completedAt: cfg.completedAt || undefined,
          address: {
            fullName: demoClient.name || "Demo Enterprise Client",
            phone: "9876543210",
            street: "Tower B, Enterprise Tech Park",
            city: "Ahmedabad",
            state: "Gujarat",
            pincode: "380015"
          },
          discountValue: 0,
          taxAmount,
          deliveryCharge,
          totalAmount,
          createdAt: new Date(now - cfg.offsetMs)
        });
        seededCount++;
      }

      await User.findByIdAndUpdate(demoClient._id, {
        $set: { totalOrders: seededCount }
      });
    }

    // 4. Record immutable audit trail of the reset
    await AuditLog.create({
      actor: req.user._id,
      actorRole: req.user.role,
      action: "SANDBOX_RESET",
      target: "System",
      meta: {
        message: `Sandbox auto-healed: cleared ${deletedOrders.deletedCount} demo orders and seeded ${seededCount} fresh records.`
      },
      severity: "info"
    });

    res.json({
      message: "Demo Sandbox reset & re-seeded cleanly!",
      summary: {
        clearedOrders: deletedOrders.deletedCount,
        clearedNotifications: deletedNotifs.deletedCount,
        clearedLogs: deletedLogs.deletedCount,
        seededOrders: seededCount
      }
    });
  } catch (err) {
    console.error("SANDBOX RESET ERROR:", err);
    res.status(500).json({ message: "Failed to reset demo sandbox" });
  }
};