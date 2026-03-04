const prisma = require('../prismaclient');
const { createActivity } = require('./activityController');

// Helper: check if user is admin
const isAdmin = (user) => user.role && user.role.toLowerCase() === 'admin';

// Create a new announcement
exports.createAnnouncement = async (req, res) => {
    try {
        const { title, body, audience } = req.body;
        const userId = req.user.userId || req.user.id;

        if (!isAdmin(req.user)) {
            return res.status(403).json({ error: 'Only admins can create announcements' });
        }

        if (!title || !body) {
            return res.status(400).json({ error: 'Title and body are required' });
        }

        const announcement = await prisma.announcement.create({
            data: {
                title,
                body,
                createdBy: userId,
                ...(audience && { audience })
            }
        });

        await createActivity({
            userId,
            action: 'CREATE_ANNOUNCEMENT',
            entity: 'Announcement',
            entityId: announcement.id,
            details: `Posted announcement "${announcement.title}"`,
            ip: req.ip
        });

        res.status(201).json({ message: '✅ Announcement created successfully', announcement });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while creating announcement' });
    }
};

// Get all announcements
exports.getAllAnnouncements = async (req, res) => {
    try {
        const announcements = await prisma.announcement.findMany({
            include: {
                createdByUser: { select: { id: true, name: true, role: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json({ announcements });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while fetching announcements' });
    }
};

// Update announcement
exports.updateAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, body, audience } = req.body;
        const userId = req.user.userId || req.user.id;

        if (!isAdmin(req.user)) {
            return res.status(403).json({ error: 'Only admins can update announcements' });
        }

        const announcement = await prisma.announcement.update({
            where: { id: parseInt(id) },
            data: { title, body, ...(audience && { audience }) }
        });

        await createActivity({
            userId,
            action: 'UPDATE_ANNOUNCEMENT',
            entity: 'Announcement',
            entityId: announcement.id,
            details: `Updated announcement "${announcement.title}"`,
            ip: req.ip
        });

        res.status(200).json({ message: '✅ Announcement updated successfully', announcement });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while updating announcement' });
    }
};

// Delete announcement
exports.deleteAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId || req.user.id;

        if (!isAdmin(req.user)) {
            return res.status(403).json({ error: 'Only admins can delete announcements' });
        }

        const announcement = await prisma.announcement.delete({
            where: { id: parseInt(id) }
        });

        await createActivity({
            userId,
            action: 'DELETE_ANNOUNCEMENT',
            entity: 'Announcement',
            entityId: announcement.id,
            details: `Deleted announcement "${announcement.title}"`,
            ip: req.ip
        });

        res.status(200).json({ message: '✅ Announcement deleted successfully', announcement });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while deleting announcement' });
    }
};
