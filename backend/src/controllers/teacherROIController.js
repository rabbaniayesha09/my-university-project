const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getTeacherROI = async (req, res) => {
    try {
        const teachers = await prisma.teacherProfile.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        payrolls: true
                    }
                },
                courses: {
                    include: {
                        results: true
                    }
                }
            }
        });

        const roiData = teachers.map(t => {
            // 💰 Salary calculation
            const totalSalary = t.user.payrolls.reduce(
                (sum, p) => sum + Number(p.amountPaid || 0),
                0
            );

            // 📊 Performance calculation
            let totalResults = 0;
            let passed = 0;

            t.courses.forEach(course => {
                course.results.forEach(r => {
                    totalResults++;
                    if (r.status === 'PASS') passed++;
                });
            });

            const performanceScore =
                totalResults === 0 ? 0 : Math.round((passed / totalResults) * 100);

            // 📈 ROI score
            const roiScore =
                totalSalary === 0
                    ? 0
                    : Math.round(performanceScore / (totalSalary / 100000));

            // 🟢🟠🔴 ROI Label
            let roiLabel = 'Low ROI';
            if (roiScore >= 80) roiLabel = 'High ROI';
            else if (roiScore >= 50) roiLabel = 'Average ROI';

            return {
                teacherId: t.id,
                teacherName: t.user.name,
                totalSalary,
                performanceScore,
                roiScore,
                roiLabel
            };
        });

        res.json(roiData);
    } catch (error) {
        console.error('Teacher ROI Error:', error);
        res.status(500).json({ error: error.message });
    }
};
