const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = require('../prismaclient');
const { createActivity } = require('../controllers/activityController'); // ✅ import activity logger

/**
 * POST /api/course
 * Admin adds a new course
 */
router.post('/', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const { code, title, creditHours, teacherId } = req.body;

        if (!code || !title || !creditHours) {
            return res.status(400).json({ error: 'code, title, and creditHours are required' });
        }

        const course = await prisma.course.create({
            data: {
                code,
                title,
                creditHours: parseInt(creditHours),
                teacherId: teacherId ? parseInt(teacherId) : null
            }
        });

        // ✅ Step 3: Log activity
        await createActivity({
            userId: req.user?.id || null, // which admin added this
            action: 'Created a new course',
            entity: 'Course',
            entityId: course.id,
            details: `Code: ${course.code}, Title: ${course.title}, CreditHours: ${course.creditHours}`,
            ip: req.ip
        });

        res.json({ message: 'Course created successfully', course });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/course
 * Admin, teacher, or student can view all courses
 */
router.get('/', authMiddleware, async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            include: {
                teacher: {
                    include: { user: true }
                }
            }
        });
        res.json({ courses });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
