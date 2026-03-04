const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = require('../prismaclient');

/**
 * GET /api/teacher/profile
 */
router.get('/profile', authMiddleware, requireRole('teacher'), async (req, res) => {
    try {
        const userId = req.user.userId;
        const teacher = await prisma.teacher.findUnique({
            where: { userId: userId },
            include: { user: true }
        });

        if (!teacher) return res.status(404).json({ error: 'Teacher profile not found' });
        res.json({ teacher });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/teacher/schedule
 * placeholder: return sample timetable rows
 */
router.get('/schedule', authMiddleware, requireRole('teacher'), async (req, res) => {
    try {
        const sampleSchedule = [
            { day: 'Mon', time: '09:00-10:30', course: 'CS101', room: 'A1' },
            { day: 'Wed', time: '11:00-12:30', course: 'CS201', room: 'B3' }
        ];
        res.json({ schedule: sampleSchedule });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/teacher/students
 * placeholder: sample students list for a teacher
 */
router.get('/students', authMiddleware, requireRole('teacher'), async (req, res) => {
    try {
        const sampleStudents = [
            { id: 1, name: 'Ali Khan', enrollmentNo: 'ENR1', email: 'ali@example.com' },
            { id: 2, name: 'Sara Iqbal', enrollmentNo: 'ENR2', email: 'sara@example.com' }
        ];
        res.json({ students: sampleStudents });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
