// src/controllers/areaFeeRiskController.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAreaFeeRisk = async (req, res) => {
    try {
        const { program } = req.query;

        const students = await prisma.studentProfile.findMany({
            where: {
                area: { not: null },
                ...(program && { program })
            },
            include: {
                FeeChallan: {
                    select: {
                        status: true
                    }
                }
            }
        });

        const areaMap = {};

        students.forEach(student => {
            const area = student.area.trim();

            if (!areaMap[area]) {
                areaMap[area] = {
                    totalStudents: 0,
                    overdueStudents: 0
                };
            }

            areaMap[area].totalStudents += 1;

            const hasOverdue = student.FeeChallan.some(
                challan => challan.status === "OVERDUE"
            );

            if (hasOverdue) {
                areaMap[area].overdueStudents += 1;
            }
        });

        const areas = Object.entries(areaMap).map(([area, data]) => ({
            area,
            totalStudents: data.totalStudents,
            overdueStudents: data.overdueStudents,
            overduePercentage: data.totalStudents === 0
                ? 0
                : Math.round((data.overdueStudents / data.totalStudents) * 100)
        }));

        res.json({ areas });

    } catch (error) {
        console.error("Area Fee Risk Error:", error);
        res.status(500).json({ error: error.message });
    }
};
