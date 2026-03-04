const express = require("express");
const router = express.Router();

const { authMiddleware, requireRole } = require("../middlewares/authmiddleware");
const notificationController = require("../controllers/notificationController");

// ✅ Fetch all notifications for logged-in user
router.get(
    "/",
    authMiddleware,
    notificationController.getNotifications
);

// ✅ Create new notification (admin only)
router.post(
    "/",
    authMiddleware,
    requireRole("admin"),
    notificationController.createNotification
);

// ✅ Mark notification as read
router.put(
    "/:id/read",
    authMiddleware,
    notificationController.markAsRead
);

module.exports = router;
