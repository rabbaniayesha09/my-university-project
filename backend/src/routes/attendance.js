const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const attendanceController = require('../controllers/attendancecontroller');

// ==============================
// MARK Attendance (Admin/Teacher)
// ==============================
router.post(
    '/mark',
    authMiddleware,
    requireRole(['teacher', 'admin']),
    attendanceController.markAttendance
);

// ==============================
// Student Attendance (Individual)
// ==============================
router.get(
    '/my',
    authMiddleware,
    requireRole('student'),
    attendanceController.getMyAttendance
);

// ==============================
// Admin/Teacher View Specific Student
// ==============================
router.get(
    '/student/:id',
    authMiddleware,
    requireRole(['teacher', 'admin']),
    attendanceController.getStudentAttendance
);

// ==============================
// Admin: View ALL student attendance
// ==============================
router.get('/all', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const records = await prisma.attendance.findMany({
            include: {
                student: { include: { user: true } },
                course: true,
                markedBy: true,
            },
            orderBy: { date: 'desc' },
        });
        res.json(records);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch attendance records' });
    }
});

// ==============================
// Teacher: View attendance for own courses
// ==============================
router.get('/my-courses', authMiddleware, requireRole('teacher'), async (req, res) => {
    try {
        const teacher = await prisma.teacherProfile.findUnique({
            where: { userId: req.user.id },
        });
        if (!teacher) return res.status(404).json({ error: 'Teacher not found' });

        const courses = await prisma.course.findMany({
            where: { teacherId: teacher.id },
            select: { id: true },
        });

        const courseIds = courses.map((c) => c.id);

        const attendance = await prisma.attendance.findMany({
            where: { courseId: { in: courseIds } },
            include: {
                student: { include: { user: true } },
                course: true,
                markedBy: true,
            },
            orderBy: { date: 'desc' },
        });

        res.json(attendance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch teacher attendance records' });
    }
});

// ==============================
// Student: View their own attendance
// ==============================
router.get('/me', authMiddleware, requireRole('student'), async (req, res) => {
    try {
        const student = await prisma.studentProfile.findUnique({
            where: { userId: req.user.id },
        });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        const attendance = await prisma.attendance.findMany({
            where: { studentId: student.id },
            include: { course: true, markedBy: true },
            orderBy: { date: 'desc' },
        });

        res.json(attendance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch your attendance' });
    }
});

// ==============================
// Student Attendance Summary (NEW ✅)
// ==============================
router.get('/summary', authMiddleware, requireRole('student'), async (req, res) => {
    try {
        const student = await prisma.studentProfile.findUnique({
            where: { userId: req.user.id },
        });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        const attendanceRecords = await prisma.attendance.findMany({
            where: { studentId: student.id },
            include: { course: true },
        });

        const summary = {};
        for (const record of attendanceRecords) {
            const courseName = record.course.title;
            if (!summary[courseName]) summary[courseName] = { present: 0, total: 0 };
            if (record.status === 'present') summary[courseName].present++;
            summary[courseName].total++;
        }

        const result = Object.entries(summary).map(([course, data]) => ({
            course,
            totalClasses: data.total,
            attended: data.present,
            percentage:
                data.total > 0
                    ? ((data.present / data.total) * 100).toFixed(2) + '%'
                    : '0%',
        }));

        res.json(result);
    } catch (err) {
        console.error('Error generating student summary:', err);
        res.status(500).json({ error: 'Server error while generating summary' });
    }
});

module.exports = router;
