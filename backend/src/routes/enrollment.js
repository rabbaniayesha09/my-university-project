const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = require('../prismaclient');
const { createActivity } = require('../controllers/activityController');


/**
 * POST /api/enrollment
 * Admin enrolls a student in a course
 */
router.post('/', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const { studentId, courseId } = req.body;
        if (!studentId || !courseId) {
            return res.status(400).json({ error: 'studentId and courseId are required' });
        }

        const enrollment = await prisma.studentCourse.create({
            data: {
                studentId: parseInt(studentId),
                courseId: parseInt(courseId)
            }
        });
        // ===== ACTIVITY LOGGING =====
        await createActivity({
            userId: req.user.userId || req.user.id,    // admin performing enrollment
            action: 'ENROLL_STUDENT',                  // short code
            entity: 'Enrollment',                      // table/entity affected
            entityId: enrollment.id,                   // newly created enrollment ID
            details: `Enrolled student ${studentId} in course ${courseId}`,
            ip: req.ip
        });


        res.json({ message: 'Student enrolled successfully', enrollment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/enrollment/student/:studentId
 * View all courses a student is enrolled in
 */
router.get('/student/:studentId', authMiddleware, async (req, res) => {
    try {
        const studentId = parseInt(req.params.studentId);

        const enrollments = await prisma.studentCourse.findMany({
            where: { studentId },
            include: { course: true }
        });

        res.json({ enrollments });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
