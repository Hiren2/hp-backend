const Notification = require("../models/Notification");

const buildQuery = (user) => {
  if (user.isDemo) {
    return { user: user._id };
  }

  const globalCondition = [{ user: null }, { user: { $exists: false } }];

  if (user.role === "user") {
    return { user: user._id };
  }

  if (user.role === "manager") {
    return {
      $or: [
        { user: user._id },
        {
          $and: [
            { $or: globalCondition },
            {
              $or: [
                { type: { $in: ["NEW_ORDER_ALERT", "SUPPORT_REQUEST"] } },
                { targetRole: { $in: ["manager", "all"] } }
              ]
            }
          ]
        }
      ]
    };
  }

  if (user.role === "admin" || user.role === "superadmin") {
    return {
      $or: [
        { user: user._id },
        {
          $and: [
            { $or: globalCondition },
            { type: { $nin: ["NEW_ORDER_ALERT", "SUPPORT_REQUEST"] } },
            { targetRole: { $nin: ["manager", "user"] } }
          ]
        }
      ]
    };
  }

  return { user: user._id };
};

exports.getNotifications = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const query = buildQuery(req.user);

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("orderId", "status service");

    res.json(notifications);
  } catch (err) {
    console.error("GET NOTIFICATIONS ERROR:", err.message);
    res.status(500).json({ message: "Failed to load notifications" });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const query = buildQuery(req.user);

    const result = await Notification.updateMany(
      { ...query, isRead: false },
      { $set: { isRead: true } }
    );

    const updatedNotifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("orderId", "status service");

    res.json({
      message: "All notifications marked as read",
      updatedCount: result.modifiedCount,
      data: updatedNotifications
    });
  } catch (err) {
    console.error("MARK READ ERROR:", err.message);
    res.status(500).json({ message: "Failed to update notifications" });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Not found" });
    }

    if (
      notification.user &&
      notification.user.toString() !== req.user._id.toString() &&
      !["admin", "superadmin"].includes(req.user.role)
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete" });
  }
};

exports.clearAllNotifications = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const query = buildQuery(req.user);
    await Notification.deleteMany(query);

    res.json({ message: "All notifications cleared successfully" });
  } catch (err) {
    console.error("CLEAR ALL ERROR:", err.message);
    res.status(500).json({ message: "Failed to clear notifications" });
  }
};