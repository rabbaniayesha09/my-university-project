const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Send a notification to a specific user.
 */
exports.sendNotification = async (userId, title, message) => {
    try {
        await prisma.notification.create({
            data: {
                userId,
                title,
                message,
            },
        });
        console.log(`✅ Notification sent to user ${userId}: ${title}`);
    } catch (error) {
        console.error("❌ Error sending notification:", error.message);
    }
};

/**
 * Send a notification to all users with a specific role.
 */
exports.sendNotificationToRole = async (role, title, message) => {
    try {
        const users = await prisma.user.findMany({ where: { role } });
        await Promise.all(
            users.map(user =>
                prisma.notification.create({
                    data: { userId: user.id, title, message },
                })
            )
        );
        console.log(`✅ Notification sent to all ${role}s`);
    } catch (error) {
        console.error("❌ Error sending bulk notifications:", error.message);
    }
};
