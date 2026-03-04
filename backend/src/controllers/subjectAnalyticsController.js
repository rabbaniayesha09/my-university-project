// src/controllers/subjectAnalyticsController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getSubjectTrends = async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            include: {
                teacher: {
                    select: {
                        user: { select: { name: true } }
                    }
                },
                students: true,
                results: true
            }
        });

        const data = courses.map(course => {
            const totalStudents = course.students.length;

            const totalResults = course.results.length;
            const passed = course.results.filter(r => r.marks >= 50).length;
            const failed = totalResults - passed;

            const avgMarks =
                totalResults === 0
                    ? 0
                    : (
                        course.results.reduce((s, r) => s + r.marks, 0) /
                        totalResults
                    ).toFixed(1);

            let status = 'LOW DEMAND';
            if (totalStudents >= 20) status = 'HIGH DEMAND';
            if (failed > passed) status = 'RISKY';

            return {
                courseId: course.id,
                courseName: course.name,
                teacherName: course.teacher?.user?.name || 'Not Assigned',
                totalStudents,
                avgMarks,
                passRate: totalResults ? `${Math.round((passed / totalResults) * 100)}%` : '0%',
                failRate: totalResults ? `${Math.round((failed / totalResults) * 100)}%` : '0%',
                status
            };
        });

        res.json({ count: data.length, subjects: data });
    } catch (error) {
        console.error('Subject Trend Error:', error);
        res.status(500).json({ error: error.message });
    }
};
