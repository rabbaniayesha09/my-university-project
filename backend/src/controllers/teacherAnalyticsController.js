const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getTeacherCostSummary = async (req, res) => {
    try {
        const teachers = await prisma.teacherProfile.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        payrolls: true   // ✅ CORRECT relation name
                    }
                },
                courses: {
                    include: {
                        students: true
                    }
                }
            }
        });

        const summary = teachers.map(t => {
            const payrolls = t.user.payrolls || [];

            const totalSalary = payrolls.reduce(
                (sum, p) => sum + (p.totalSalary || 0),
                0
            );

            const studentsTaught = t.courses.reduce(
                (sum, c) => sum + c.students.length,
                0
            );

            return {
                teacherId: t.id,
                teacherName: t.user.name,
                totalSalaryPaid: totalSalary,
                subjectsHandled: t.courses.length,
                studentsTaught
            };
        });

        res.json(summary);
    } catch (error) {
        console.error("Teacher Cost Error:", error);
        res.status(500).json({ error: error.message });
    }
};
