const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

const prisma = new PrismaClient();

/**
 * @route   GET /api/admin/attendance/summary
 * @desc    Get both student and teacher attendance summary
 * @access  Admin only
 */
router.get(
    "/summary",
    authMiddleware,
    requireRole(["admin"]),
    async (req, res) => {
        try {
            // 🧠 Fetch Student Attendance
            const studentAttendance = await prisma.attendance.findMany({
                include: {
                    student: {
                        include: {
                            user: { select: { id: true, name: true, email: true } },
                        },
                    },
                    course: { select: { id: true, code: true, title: true } },
                    markedBy: {
                        select: { id: true, name: true, email: true, role: true },
                    },
                },
                orderBy: { date: "desc" },
            });

            // 🧠 Fetch Teacher Attendance
            const teacherAttendance = await prisma.teacherAttendance.findMany({
                include: {
                    teacher: {
                        include: {
                            user: { select: { id: true, name: true, email: true } },
                        },
                    },
                    markedBy: {
                        select: { id: true, name: true, email: true, role: true },
                    },
                },
                orderBy: { date: "desc" },
            });

            res.json({
                studentAttendance,
                teacherAttendance,
            });
        } catch (error) {
            console.error("Error fetching admin attendance summary:", error);
            res.status(500).json({ error: "Failed to fetch attendance summary" });
        }
    }
);

module.exports = router;
