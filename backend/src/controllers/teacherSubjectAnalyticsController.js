// src/controllers/teacherSubjectAnalyticsController.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getTeacherSubjectEffectiveness = async (req, res) => {
    try {
        const teachers = await prisma.teacherProfile.findMany({
            include: {
                user: { select: { name: true } },
                courses: {
                    include: {
                        students: true,
                        results: true
                    }
                }
            }
        });

        const response = [];

        teachers.forEach(teacher => {
            teacher.courses.forEach(course => {
                const totalStudents = course.students.length;
                const results = course.results;

                const totalMarks = results.reduce((sum, r) => sum + (r.marks || 0), 0);
                const avgMarks = results.length ? totalMarks / results.length : 0;

                const passed = results.filter(r => r.marks >= 40).length;
                const passRate = results.length ? (passed / results.length) * 100 : 0;
                const failRate = 100 - passRate;

                let status = "POOR";
                if (passRate >= 70 && avgMarks >= 60) status = "EXCELLENT";
                else if (passRate >= 50) status = "AVERAGE";

                response.push({
                    teacherName: teacher.user.name,
                    courseId: course.id,
                    subjectName: course.name,
                    totalStudents,
                    avgMarks: avgMarks.toFixed(1),
                    passRate: passRate.toFixed(0) + "%",
                    failRate: failRate.toFixed(0) + "%",
                    status
                });
            });
        });

        res.json({
            count: response.length,
            data: response
        });

    } catch (error) {
        console.error("Teacher Subject Effectiveness Error:", error);
        res.status(500).json({ error: error.message });
    }
};
