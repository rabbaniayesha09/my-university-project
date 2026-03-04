const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const { createActivity } = require('../controllers/activityController');



const prisma = new PrismaClient();

// ==============================
// MARK TEACHER ATTENDANCE (Admin or Teacher)
// ==============================
router.post(
    '/mark',
    authMiddleware,
    requireRole(['admin', 'teacher']),
    async (req, res) => {
        try {
            const { teacherId, date, status } = req.body;

            if (!teacherId || !date || !status) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            const existing = await prisma.teacherAttendance.findFirst({
                where: {
                    teacherId,
                    date: new Date(date),
                },
            });

            if (existing) {
                return res.status(400).json({
                    error: 'Attendance already marked for this teacher on this date',
                });
            }

            const attendance = await prisma.teacherAttendance.create({
                data: {
                    teacher: { connect: { id: teacherId } },
                    date: new Date(date),
                    status,
                    markedBy: { connect: { id: req.user.id } },
                },
                include: {
                    teacher: { include: { user: true } },
                    markedBy: true,
                },
            });
            // ===== ACTIVITY LOGGING =====
            await createActivity({
                userId: req.user.userId,                  // Who marked the attendance
                action: 'CREATE_TEACHER_ATTENDANCE',      // Action type
                entity: 'TeacherAttendance',              // Model affected
                entityId: attendance.id,                  // ID of attendance row
                details: `Marked ${status} for teacher ${attendance.teacher.user.name} on ${attendance.date.toDateString()}`,
                ip: req.ip
            });

            res.status(201).json(attendance);
        } catch (error) {
            console.error('❌ Error marking teacher attendance:', error);
            res.status(500).json({ error: 'Failed to mark teacher attendance' });
        }
    }
);

// ==============================
// 1️⃣ Admin: View all teacher attendance
// ==============================
router.get('/all', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const attendance = await prisma.teacherAttendance.findMany({
            include: {
                teacher: { include: { user: true } },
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
// 2️⃣ Teacher: View their own attendance
// ==============================
router.get('/my', authMiddleware, requireRole(['teacher']), async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;
        if (!userId) {
            return res
                .status(400)
                .json({ error: 'Invalid token: user ID not found.' });
        }

        const teacher = await prisma.teacherProfile.findFirst({
            where: { userId: userId },
        });

        if (!teacher) {
            return res.status(404).json({
                error: 'No teacher profile found for this user.',
            });
        }

        const attendanceRecords = await prisma.teacherAttendance.findMany({
            where: { teacherId: teacher.id },
            include: {
                markedBy: {
                    select: { id: true, email: true, role: true },
                },
            },
            orderBy: { date: 'desc' },
        });

        if (attendanceRecords.length === 0) {
            return res.status(200).json({
                message: 'No attendance records found yet for this teacher.',
                attendance: [],
            });
        }

        res.status(200).json({ attendance: attendanceRecords });
    } catch (error) {
        console.error('Error fetching teacher attendance:', error);
        res.status(500).json({ error: 'Failed to fetch teacher attendance records' });
    }
});

// ==============================
// 3️⃣ Admin: Attendance Summary
// ==============================
router.get('/summary', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const summary = await prisma.teacherAttendance.groupBy({
            by: ['teacherId', 'status'],
            _count: { status: true },
        });

        const teacherDetails = await prisma.teacherProfile.findMany({
            include: { user: true },
        });

        const result = teacherDetails.map((teacher) => {
            const teacherSummary = summary.filter((s) => s.teacherId === teacher.id);
            return {
                teacherId: teacher.id,
                name: teacher.user.name,
                present:
                    teacherSummary.find((s) => s.status === 'present')?._count.status ||
                    0,
                absent:
                    teacherSummary.find((s) => s.status === 'absent')?._count.status ||
                    0,
                leave:
                    teacherSummary.find((s) => s.status === 'leave')?._count.status ||
                    0,
            };
        });

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch attendance summary' });
    }
});

module.exports = router;
