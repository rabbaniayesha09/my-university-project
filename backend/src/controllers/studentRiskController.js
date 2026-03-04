const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getStudentRiskList = async (req, res) => {
    try {
        const students = await prisma.studentProfile.findMany({
            include: {
                user: { select: { id: true, name: true } },
                attendances: true,
                FeeChallan: true
            }
        });

        const results = [];

        for (const s of students) {
            // Attendance %
            const totalClasses = s.attendances.length;
            const present = s.attendances.filter(a => a.status === 'PRESENT').length;
            const attendancePercent = totalClasses === 0 ? 100 : (present / totalClasses) * 100;

            // Result average
            const marksAgg = await prisma.result.aggregate({
                _avg: { marks: true },
                where: { studentId: s.userId }
            });

            const avgMarks = marksAgg._avg.marks || 0;

            // Fee dues
            const unpaid = s.FeeChallan.filter(c => c.status !== 'PAID').length;

            const risks = [];
            if (attendancePercent < 75) risks.push('Low Attendance');
            if (avgMarks < 40) risks.push('Low Performance');
            if (unpaid >= 2) risks.push('Fee Due');

            if (risks.length > 0) {
                results.push({
                    studentId: s.id,
                    name: s.user.name,
                    attendancePercent: attendancePercent.toFixed(1),
                    avgMarks: avgMarks.toFixed(1),
                    unpaidChallans: unpaid,
                    riskLevel: risks.length >= 2 ? 'HIGH' : 'MEDIUM',
                    risks
                });
            }
        }

        res.json({
            count: results.length,
            students: results
        });

    } catch (err) {
        console.error('Student Risk Error:', err);
        res.status(500).json({ error: err.message });
    }
};
