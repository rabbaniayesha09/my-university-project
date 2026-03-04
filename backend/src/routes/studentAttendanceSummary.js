const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = new PrismaClient();

// ==============================
// 1️⃣ Admin: View summary of ALL students
// ==============================
router.get('/admin-summary', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const students = await prisma.student.findMany({
            include: {
                user: true,
                attendances: true,
            },
        });

        const summary = students.map((student) => {
            const present = student.attendances.filter(a => a.status === 'present').length;
            const absent = student.attendances.filter(a => a.status === 'absent').length;
            const leave = student.attendances.filter(a => a.status === 'leave').length;

            return {
                studentId: student.id,
                name: student.user.name,
                present,
                absent,
                leave,
            };
        });

        res.json(summary);
    } catch (error) {
        console.error('Error fetching student summary:', error);
        res.status(500).json({ error: 'Failed to fetch student summary' });
    }
});

// ==============================
// 2️⃣ Teacher: View summary of their students
// ==============================
router.get('/teacher-summary', authMiddleware, requireRole('teacher'), async (req, res) => {
    try {
        const teacher = await prisma.teacher.findUnique({
            where: { userId: req.user.id },
            include: {
                courses: {
                    include: {
                        enrollments: {
                            include: {
                                student: { include: { user: true, attendances: true } },
                            },
                        },
                    },
                },
            },
        });

        if (!teacher) return res.status(404).json({ error: 'Teacher not found' });

        const studentsMap = new Map();

        teacher.courses.forEach(course => {
            course.enrollments.forEach(enrollment => {
                const student = enrollment.student;
                if (!studentsMap.has(student.id)) {
                    const present = student.attendances.filter(a => a.status === 'present').length;
                    const absent = student.attendances.filter(a => a.status === 'absent').length;
                    const leave = student.attendances.filter(a => a.status === 'leave').length;

                    studentsMap.set(student.id, {
                        studentId: student.id,
                        name: student.user.name,
                        present,
                        absent,
                        leave,
                    });
                }
            });
        });

        res.json(Array.from(studentsMap.values()));
    } catch (error) {
        console.error('Error fetching teacher student summary:', error);
        res.status(500).json({ error: 'Failed to fetch teacher student summary' });
    }
});

// ==============================
// 3️⃣ Student: View their own summary
// ==============================
router.get('/my-summary', authMiddleware, requireRole('student'), async (req, res) => {
    try {
        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            include: { attendances: true, user: true },
        });

        if (!student) return res.status(404).json({ error: 'Student not found' });

        const present = student.attendances.filter(a => a.status === 'present').length;
        const absent = student.attendances.filter(a => a.status === 'absent').length;
        const leave = student.attendances.filter(a => a.status === 'leave').length;

        res.json({
            studentId: student.id,
            name: student.user.name,
            present,
            absent,
            leave,
        });
    } catch (error) {
        console.error('Error fetching student summary:', error);
        res.status(500).json({ error: 'Failed to fetch your summary' });
    }
});

module.exports = router;
