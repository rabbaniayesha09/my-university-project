// src/controllers/activityController.js
const prisma = require('../prismaclient');

/**
 * createActivity - record an action in ActivityLog
 * Accepts: { userId, action, entity, entityId, details, ip }
 */
exports.createActivity = async ({ userId, action, entity, entityId, details, ip }) => {
    try {
        await prisma.activityLog.create({
            data: {
                userId: userId || null,
                action: action || null,
                entity: entity || null,
                entityId: entityId || null,
                details: details ? String(details) : null,
                ip: ip || null
            }
        });
    } catch (err) {
        // Logging must not break main flow
        console.error('Failed to create activity log:', err.message);
    }
};

exports.getLogs = async (req, res) => {
    try {
        const logs = await prisma.activityLog.findMany({
            include: { user: { select: { id: true, name: true, role: true } } },
            orderBy: { createdAt: 'desc' },
            take: 500
        });
        res.json({ logs });
    } catch (err) {
        console.error('Error fetching logs:', err);
        res.status(500).json({ error: 'Server error while fetching logs' });
    }
};
