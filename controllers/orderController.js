const crypto = require("crypto");
const Order = require("../models/Order");
const Service = require("../models/Service");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const Notification = require("../models/Notification");
const { validateAndComputeCoupon } = require("../utils/validateCoupon");

const sseClients = new Set();

const broadcastOrderEvent = (eventName, payload, isDemo = false) => {
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    if (Boolean(client.isDemo) !== Boolean(isDemo)) continue;
    try {
      client.res.write(serialized);
    } catch {
      sseClients.delete(client);
    }
  }
};

const streamOrderEvents = (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  const client = {
    res,
    userId: req.user?._id?.toString(),
    role: req.user?.role,
    isDemo: Boolean(req.user?.isDemo)
  };
  sseClients.add(client);

  res.write(
    `event: connected\ndata: ${JSON.stringify({
      status: "live",
      sandbox: client.isDemo,
      timestamp: Date.now()
    })}\n\n`
  );

  const heartbeat = setInterval(() => {
    try {
      res.write(`: ping ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(client);
    }
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    sseClients.delete(client);
  });
};

const getCatchyTitle = (action) => {
  const titles = {
    ORDER_CREATED: "Order Placed! 🛒",
    ORDER_APPROVED: "Order Approved ✅",
    ORDER_PROCESSING: "Work in Progress ⚙️",
    ORDER_SHIPPED: "On the Way 🚚",
    ORDER_DELIVERED: "Service Completed 📦",
    ORDER_REJECTED: "Order Update ❌",
    NEW_ORDER_ALERT: "Action Required: New Order 📥",
    PAYMENT_SUCCESS: "Payment Received 💳"
  };
  return titles[action] || "Notification Update";
};

const createNotification = async (userId, role, action, message, orderId) => {
  try {
    await Notification.create({
      user: userId,
      title: getCatchyTitle(action),
      message: message,
      type: action,
      orderId: orderId,
      isRead: false
    });
  } catch (err) {
    console.error("🔥 NOTIFICATION SYSTEM ERROR:", err.message);
  }
};

const migrateLegacyOrders = async () => {
  try {
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const updated = await Order.updateMany(
      {
        status: { $in: ["Approved", "Processing"] },
        updatedAt: { $lte: fiveMinsAgo }
      },
      {
        status: "Completed",
        completedAt: new Date()
      }
    );
    if (updated.modifiedCount > 0) {
      console.log(
        "🔥 LEGACY ORDERS MIGRATED TO COMPLETED (DELIVERED):",
        updated.modifiedCount
      );
    }
  } catch (err) {
    console.error("LEGACY MIGRATION ERROR:", err.message);
  }
};

const fixOldShippedOrders = async () => {
  try {
    const twoMinsAgo = new Date(Date.now() - 2 * 60 * 1000);
    const updated = await Order.updateMany(
      {
        status: "Shipped",
        updatedAt: { $lte: twoMinsAgo }
      },
      {
        status: "Completed",
        completedAt: new Date()
      }
    );
    if (updated.modifiedCount > 0) {
      console.log("🔥 OLD SHIPPED FIXED:", updated.modifiedCount);
    }
  } catch (err) {
    console.error("OLD FIX ERROR:", err.message);
  }
};

const startAutoDeliveryChecker = () => {
  setInterval(async () => {
    try {
      const orders = await Order.find({ status: "Shipped" });
      for (const o of orders) {
        const timePassedMs = Date.now() - new Date(o.updatedAt).getTime();

        if (timePassedMs >= 20000) {
          o.status = "Completed";
          o.completedAt = new Date();
          o.resolutionTime = Math.round((o.completedAt - o.createdAt) / 1000);

          await o.save({ validateBeforeSave: false });

          await createNotification(
            o.user,
            "user",
            "ORDER_DELIVERED",
            "📦 Excellent news! Your service order has been successfully delivered. Thank you for trusting H&P Solutions!",
            o._id
          );

          const owner = await User.findById(o.user).select("isDemo");
          broadcastOrderEvent(
            "order_updated",
            {
              orderId: o._id,
              status: "Completed",
              autoDelivered: true
            },
            Boolean(owner?.isDemo)
          );

          console.log("🚀 AUTO DELIVERED:", o._id);
        }
      }
    } catch (err) {
      console.error("AUTO DELIVERY ERROR:", err.message);
    }
  }, 20000);
};

const createOrder = async (req, res) => {
  try {
    const {
      serviceId,
      priority,
      address,
      paymentMethod,
      couponCode
    } = req.body;

    if (!serviceId) {
      return res.status(400).json({ message: "serviceId is required" });
    }
    if (!address || !address.fullName || !address.phone || !address.city) {
      return res.status(400).json({ message: "Complete address is required" });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    const basePrice = Math.max(0, Number(service.price || service.basePrice || 0));
    let discount = 0;
    let discountedPrice = basePrice;
    let appliedCouponCode = null;

    if (couponCode && String(couponCode).trim()) {
      const couponResult = await validateAndComputeCoupon(couponCode, basePrice);
      if (!couponResult.valid) {
        return res.status(400).json({
          message: couponResult.reason || "Invalid or inactive coupon code"
        });
      }
      discount = couponResult.discount;
      discountedPrice = couponResult.finalAmount;
      appliedCouponCode = couponResult.code;
    }

    const taxAmount = Math.round(discountedPrice * 0.18);
    const deliveryCharge =
      discountedPrice === 0 ? 0 : discountedPrice > 1000 ? 0 : 49;

    const totalAmount = discountedPrice + taxAmount + deliveryCharge;

    const order = await Order.create({
      user: req.user._id,
      service: serviceId,
      status: "Pending",
      paymentMethod: paymentMethod || "Online",
      paymentStatus: "Pending",
      priority: priority || "Medium",
      address,
      couponCode: appliedCouponCode,
      discountValue: discount,
      taxAmount: taxAmount,
      deliveryCharge: deliveryCharge,
      totalAmount: totalAmount
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalOrders: 1 } });
    await Service.findByIdAndUpdate(serviceId, {
      $inc: { totalOrders: 1, popularityScore: 1 }
    });

    await createNotification(
      req.user._id,
      req.user.role,
      "ORDER_CREATED",
      "🛒 Order placed successfully. A manager will review and approve it shortly.",
      order._id
    );

    const managerQuery = { role: "manager" };
    if (req.user && req.user.isDemo) {
      managerQuery.isDemo = true;
    } else {
      managerQuery.isDemo = { $ne: true };
    }

    const managers = await User.find(managerQuery);

    for (let m of managers) {
      await Notification.create({
        user: m._id,
        title: "New Service Request! 📥",
        message: `A new order #${order._id
          .toString()
          .slice(-6)
          .toUpperCase()} is waiting for your approval.`,
        type: "NEW_ORDER_ALERT",
        orderId: order._id
      });
    }

    broadcastOrderEvent(
      "order_created",
      {
        orderId: order._id,
        status: order.status,
        serviceName: service.name,
        customerName: req.user?.name || "Client",
        totalAmount
      },
      Boolean(req.user?.isDemo)
    );

    res.status(201).json(order);
  } catch (err) {
    console.error("CREATE ORDER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("service")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    console.error("GET MY ORDERS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    let query = {};

    if (req.user && req.user.isDemo) {
      const demoUsers = await User.find({ isDemo: true }).select("_id");
      query.user = { $in: demoUsers.map((u) => u._id) };
    } else {
      const realUsers = await User.find({ isDemo: { $ne: true } }).select("_id");
      query.user = { $in: realUsers.map((u) => u._id) };
    }

    const orders = await Order.find(query)
      .populate("user", "email name isDemo")
      .populate("service")
      .populate("processedBy", "email role")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    console.error("GET ALL ORDERS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status, managerNotes } = req.body;
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const orderOwner = await User.findById(order.user);
    if (req.user.isDemo && (!orderOwner || !orderOwner.isDemo)) {
      return res
        .status(403)
        .json({ message: "Sandbox Mode: You cannot modify real user orders." });
    }
    if (!req.user.isDemo && orderOwner && orderOwner.isDemo) {
      return res
        .status(403)
        .json({ message: "Real managers cannot modify demo sandbox orders." });
    }

    const validTransitions = {
      Pending: ["Approved", "Rejected"],
      Approved: ["Processing"],
      Processing: ["Shipped"]
    };

    if (
      !validTransitions[order.status] ||
      !validTransitions[order.status].includes(status)
    ) {
      return res.status(400).json({
        message: `Invalid action. Cannot change status from ${order.status} to ${status}`
      });
    }

    const previousStatus = order.status;

    order.status = status;
    order.processedBy = req.user._id;
    order.processedAt = new Date();

    if (managerNotes) {
      order.managerNotes = managerNotes;
    }

    await order.save({ validateBeforeSave: false });

    try {
      await AuditLog.create({
        actor: req.user._id,
        actorRole: req.user.role,
        action: `ORDER_${String(status).toUpperCase()}`,
        target: "Order",
        severity: status === "Rejected" ? "warning" : "info",
        meta: {
          orderId: order._id,
          message: `Order #${order._id
            .toString()
            .slice(-6)
            .toUpperCase()} transitioned from ${previousStatus} to ${status}`,
          from: previousStatus,
          to: status,
          notes: managerNotes || ""
        }
      });
    } catch (logErr) {
      console.error("ORDER AUDIT LOG FAILED:", logErr.message);
    }

    if (status === "Approved") {
      await createNotification(
        order.user,
        "user",
        "ORDER_APPROVED",
        "✅ Great news! Your order has been approved. We are preparing to start the service.",
        order._id
      );
    } else if (status === "Processing") {
      await createNotification(
        order.user,
        "user",
        "ORDER_PROCESSING",
        "⚙️ Your order is now being processed by our experts. We're on it!",
        order._id
      );
    } else if (status === "Shipped") {
      await createNotification(
        order.user,
        "user",
        "ORDER_SHIPPED",
        "🚚 Your service order has been dispatched and is on the way to your location.",
        order._id
      );
    } else if (status === "Rejected") {
      const rejectMessage = managerNotes
        ? `❌ Order Rejected. Reason: ${managerNotes}`
        : "❌ We regret to inform you that your order was rejected. Please contact support for details.";
      await createNotification(
        order.user,
        "user",
        "ORDER_REJECTED",
        rejectMessage,
        order._id
      );
    }

    try {
      const adminQuery = req.user.isDemo
        ? { role: { $in: ["admin", "superadmin"] }, isDemo: true }
        : { role: { $in: ["admin", "superadmin"] }, isDemo: { $ne: true } };
      const systemAdmins = await User.find(adminQuery);

      for (let admin of systemAdmins) {
        if (admin._id.toString() !== req.user._id.toString()) {
          await Notification.create({
            user: admin._id,
            title: "Manager Action Report 📊",
            message: `Platform Update: Order #${order._id
              .toString()
              .slice(-6)
              .toUpperCase()} was marked as '${status}' by ${req.user.email}.`,
            type: "SYSTEM_ALERT",
            orderId: order._id,
            isRead: false
          });
        }
      }
    } catch (notifErr) {
      console.error("Failed to notify admins of manager action:", notifErr);
    }

    broadcastOrderEvent(
      "order_updated",
      {
        orderId: order._id,
        status: order.status,
        updatedBy: req.user.email
      },
      Boolean(req.user?.isDemo)
    );

    res.json(order);
  } catch (err) {
    console.error("🔥 UPDATE ORDER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const deleteMyOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    if (order.status !== "Completed") {
      return res
        .status(400)
        .json({ message: "Only delivered orders can be deleted" });
    }

    await Order.findByIdAndDelete(order._id);
    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    console.error("DELETE ORDER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const getManagerStats = async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.isDemo) {
      const demoUsers = await User.find({ isDemo: true }).select("_id");
      query.user = { $in: demoUsers.map((u) => u._id) };
    } else {
      const realUsers = await User.find({ isDemo: { $ne: true } }).select("_id");
      query.user = { $in: realUsers.map((u) => u._id) };
    }

    const stats = await Promise.all([
      Order.countDocuments(query),
      Order.countDocuments({ ...query, status: "Pending" }),
      Order.countDocuments({ ...query, status: "Approved" }),
      Order.countDocuments({ ...query, status: "Rejected" }),
      Order.countDocuments({ ...query, status: "Processing" }),
      Order.countDocuments({ ...query, status: "Shipped" }),
      Order.countDocuments({ ...query, status: "Completed" })
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.countDocuments({
      ...query,
      createdAt: { $gte: today }
    });

    res.json({
      totalOrders: stats[0],
      todayOrders,
      pendingOrders: stats[1],
      approvedOrders: stats[2],
      rejectedOrders: stats[3],
      processingOrders: stats[4],
      shippedOrders: stats[5],
      completedOrders: stats[6]
    });
  } catch (err) {
    console.error("MANAGER STATS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    let userQuery = {};
    let orderQuery = {};

    if (req.user && req.user.isDemo) {
      const demoUsers = await User.find({ isDemo: true }).select("_id");
      userQuery.isDemo = true;
      orderQuery.user = { $in: demoUsers.map((u) => u._id) };
    } else {
      const realUsers = await User.find({ isDemo: { $ne: true } }).select("_id");
      userQuery.isDemo = { $ne: true };
      orderQuery.user = { $in: realUsers.map((u) => u._id) };
    }

    const [totalUsers, totalServices, totalOrders] = await Promise.all([
      User.countDocuments(userQuery),
      Service.countDocuments(),
      Order.countDocuments(orderQuery)
    ]);

    const stats = await Promise.all([
      Order.countDocuments({ ...orderQuery, status: "Pending" }),
      Order.countDocuments({ ...orderQuery, status: "Approved" }),
      Order.countDocuments({ ...orderQuery, status: "Rejected" }),
      Order.countDocuments({ ...orderQuery, status: "Processing" }),
      Order.countDocuments({ ...orderQuery, status: "Shipped" }),
      Order.countDocuments({ ...orderQuery, status: "Completed" })
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.countDocuments({
      ...orderQuery,
      createdAt: { $gte: today }
    });

    const ordersWithService = await Order.find({
      ...orderQuery,
      status: { $in: ["Approved", "Processing", "Shipped", "Completed"] }
    }).populate("service");

    let revenueTrend = [
      { name: "Sun", revenue: 0 },
      { name: "Mon", revenue: 0 },
      { name: "Tue", revenue: 0 },
      { name: "Wed", revenue: 0 },
      { name: "Thu", revenue: 0 },
      { name: "Fri", revenue: 0 },
      { name: "Sat", revenue: 0 }
    ];

    ordersWithService.forEach((order) => {
      const orderDay = new Date(order.createdAt).getDay();

      let revAmount = Number(order.totalAmount);

      if (!revAmount || isNaN(revAmount) || revAmount === 0) {
        if (order.service && order.service.basePrice) {
          revAmount = Number(order.service.basePrice);
        } else if (order.service && order.service.price) {
          revAmount = Number(order.service.price);
        } else {
          revAmount = 1500;
        }
      }

      if (revAmount > 0) {
        revenueTrend[orderDay].revenue += revAmount;
      }
    });

    const currentDayIndex = new Date().getDay();
    const sortedRevenueTrend = [
      ...revenueTrend.slice(currentDayIndex + 1),
      ...revenueTrend.slice(0, currentDayIndex + 1)
    ];

    res.json({
      totalUsers,
      totalServices,
      totalOrders,
      todayOrders,
      pendingOrders: stats[0],
      approvedOrders: stats[1],
      rejectedOrders: stats[2],
      processingOrders: stats[3],
      shippedOrders: stats[4],
      completedOrders: stats[5],
      revenueTrend: sortedRevenueTrend
    });
  } catch (err) {
    console.error("ADMIN STATS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

const capturePayment = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (
      order.user.toString() !== req.user._id.toString() &&
      !["admin", "superadmin"].includes(req.user.role)
    ) {
      return res
        .status(403)
        .json({ message: "Unauthorized payment attempt for this order." });
    }

    if (order.paymentStatus === "Paid") {
      return res.json({ message: "Payment already captured", order });
    }

    if (status === "success") {
      order.paymentStatus = "Paid";
      order.transactionId =
        "TXN_" + crypto.randomBytes(5).toString("hex").toUpperCase();

      order.status = "Pending";
      await order.save({ validateBeforeSave: false });

      await createNotification(
        order.user,
        "user",
        "PAYMENT_SUCCESS",
        "💳 Payment Successful! Your order has been placed and is waiting for manager approval.",
        order._id
      );

      broadcastOrderEvent(
        "order_updated",
        {
          orderId: order._id,
          status: order.status,
          paymentStatus: "Paid"
        },
        Boolean(req.user?.isDemo)
      );

      res.json({ message: "Payment Captured & Order Pending Approval", order });
    } else {
      order.paymentStatus = "Failed";
      await order.save({ validateBeforeSave: false });
      res.status(400).json({ message: "Payment Failed" });
    }
  } catch (err) {
    console.error("PAYMENT ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

migrateLegacyOrders();
fixOldShippedOrders();
startAutoDeliveryChecker();

module.exports = {
  streamOrderEvents,
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  deleteMyOrder,
  getManagerStats,
  getAdminStats,
  capturePayment
};