const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getTeacherPerformance = async (req, res) => {
    try {
        const teachers = await prisma.teacherProfile.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                courses: {
                    include: {
                        results: true   // ✅ assuming Result is linked to Course
                    }
                }
            }
        });

        const performance = teachers.map(t => {
            let totalResults = 0;
            let passed = 0;
            let failed = 0;

            t.courses.forEach(course => {
                course.results.forEach(r => {
                    totalResults++;
                    if (r.status === 'PASS') passed++;
                    if (r.status === 'FAIL') failed++;
                });
            });

            const passRate = totalResults === 0
                ? 0
                : Math.round((passed / totalResults) * 100);

            return {
                teacherId: t.id,
                teacherName: t.user.name,
                totalStudentsEvaluated: totalResults,
                passedStudents: passed,
                failedStudents: failed,
                passRate,
                performanceScore: passRate // simple & clear
            };
        });

        res.json(performance);
    } catch (error) {
        console.error("Teacher Performance Error:", error);
        res.status(500).json({ error: error.message });
    }
};
