const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getStudentDashboard = async (req, res) => {
    try {
        const userId = req.user.id;

        // Student Profile
        const student = await prisma.studentProfile.findUnique({
            where: { userId },
            include: {
                courses: { include: { course: true } }
            }
        });

        // Announcements
        const announcements = await prisma.announcement.findMany({
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        // Attendance percentage
        const attendance = await prisma.attendance.groupBy({
            by: ['status'],
            where: { studentId: student.id },
            _count: true
        });

        const total = attendance.reduce((a, b) => a + b._count, 0);
        const present = attendance.find(a => a.status === 'present')?._count || 0;
        const attendancePercent = total ? Math.round((present / total) * 100) : 0;

        // Fee Summary
        const fee = await prisma.feeChallan.findMany({
            where: { studentId: student.id }
        });

        const paid = fee.filter(f => f.status === 'paid').length;
        const unpaid = fee.filter(f => f.status === 'unpaid').length;

        res.json({
            student,
            announcements,
            attendancePercent,
            feeSummary: { paid, unpaid }
        });

    } catch (error) {
        console.log("Dashboard Error", error);
        res.status(500).json({ message: "Dashboard Error" });
    }
};
