// src/controllers/areaAnalyticsController.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAreaAnalytics = async (req, res) => {
    try {
        const { program } = req.query;

        const students = await prisma.studentProfile.findMany({
            where: {
                area: { not: null },
                ...(program && { program })
            },
            include: {
                FeeChallan: {
                    where: { status: "PAID" },
                    select: { amount: true }
                }
            }
        });

        const areaMap = {};

        students.forEach(student => {
            const area = student.area.trim();

            if (!areaMap[area]) {
                areaMap[area] = {
                    students: 0,
                    totalFeesPaid: 0
                };
            }

            areaMap[area].students += 1;

            const paidAmount = student.FeeChallan.reduce(
                (sum, c) => sum + c.amount,
                0
            );

            areaMap[area].totalFeesPaid += paidAmount;
        });

        const areas = Object.entries(areaMap).map(([area, data]) => ({
            area,
            students: data.students,
            totalFeesPaid: Math.round(data.totalFeesPaid),
            avgFeePerStudent:
                data.students === 0
                    ? 0
                    : Math.round(data.totalFeesPaid / data.students)
        }));

        res.json({ areas });

    } catch (error) {
        console.error("Area Analytics Error:", error);
        res.status(500).json({ error: error.message });
    }
};
