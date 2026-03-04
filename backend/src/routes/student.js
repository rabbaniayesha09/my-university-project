const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = require('../prismaclient');

/**
 * GET /api/student/profile
 * returns the student's user + profile info (based on logged-in user)
 */
router.get('/profile', authMiddleware, requireRole('student'), async (req, res) => {
    try {
        const userId = req.user.userId;
        const student = await prisma.student.findUnique({
            where: { userId: userId },
            include: { user: true }
        });

        if (!student) return res.status(404).json({ error: 'Student profile not found' });
        res.json({ student });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/student/attendance
 * placeholder endpoint — returns a small sample or empty array.
 * We'll replace it later with real Attendance model queries.
 */
router.get('/attendance', authMiddleware, requireRole('student'), async (req, res) => {
    try {
        // TODO: replace with real DB query when Attendance model exists
        const sample = [
            { course: 'CS101', date: '2025-10-01', status: 'present' },
            { course: 'CS101', date: '2025-10-03', status: 'absent' }
        ];
        res.json({ attendance: sample });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/student/fees
 * placeholder endpoint — returns sample dues/payments
 */
router.get('/fees', authMiddleware, requireRole('student'), async (req, res) => {
    try {
        // TODO: query Fee model later
        const sampleFees = [
            { semester: 'Fall 2025', amount: 2000, dueDate: '2025-11-01', status: 'unpaid' },
            { semester: 'Spring 2025', amount: 2000, dueDate: '2025-04-01', status: 'paid' }
        ];
        res.json({ fees: sampleFees });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
