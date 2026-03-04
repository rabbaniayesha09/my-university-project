

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all notifications for logged-in user
exports.getNotifications = async (req, res) => {
    try {
        console.log("Logged-in user id:", req.user.id);
        const userId = req.user.id; // comes from auth middleware
        const notifications = await prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create new notification (Admin only)
exports.createNotification = async (req, res) => {
    try {
        const { title, message, targetType, targetId } = req.body;
        // targetType can be: 'teacher', 'student', 'all', or 'single'
        // targetId is used only if targetType === 'single'

        let users = [];

        if (targetType === "teacher") {
            users = await prisma.user.findMany({
                where: { role: { equals: "teacher", mode: "insensitive" } }
            });
        }
        else if (targetType === "student") {
            users = await prisma.user.findMany({
                where: { role: { equals: "student", mode: "insensitive" } }
            });
        }
        else if (targetType === "all") {
            users = await prisma.user.findMany();
        }
        else if (targetType === "single" && targetId) {
            const user = await prisma.user.findUnique({ where: { id: parseInt(targetId) } });
            if (user) users.push(user);
        }


        if (users.length === 0) {
            return res.status(404).json({ message: "No users found for the selected target type." });
        }

        // Create notifications for all target users
        const notifications = await Promise.all(
            users.map(user =>
                prisma.notification.create({
                    data: {
                        userId: user.id,
                        title,
                        message,
                    },
                })
            )
        );

        res.status(201).json({
            message: `Notification sent to ${users.length} ${targetType}(s).`,
            count: users.length,
            notifications,
        });
    } catch (error) {
        console.error("Error creating notifications:", error);
        res.status(500).json({ error: error.message });
    }
};


// Mark notification as read
exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await prisma.notification.update({
            where: { id: parseInt(id) },
            data: { isRead: true },
        });
        res.json(notification);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
