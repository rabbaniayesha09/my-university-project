const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getExecutiveAreaDashboard = async (req, res) => {
    try {
        const students = await prisma.studentProfile.findMany({
            where: { area: { not: null } },
            include: {
                user: { select: { createdAt: true } },
                FeeChallan: {
                    where: { status: "PAID" },
                    select: { amount: true }
                }
            }
        });

        const areaMap = {};
        const trendMap = {};

        students.forEach(s => {
            const area = s.area.trim();
            const year = new Date(s.user.createdAt).getFullYear();

            // --- Main area summary ---
            if (!areaMap[area]) {
                areaMap[area] = {
                    area,
                    students: 0,
                    totalFees: 0
                };
            }

            areaMap[area].students += 1;

            const paid = s.FeeChallan.reduce(
                (sum, f) => sum + Number(f.amount || 0),
                0
            );

            areaMap[area].totalFees += paid;

            // --- Trend ---
            if (!trendMap[year]) trendMap[year] = {};
            if (!trendMap[year][area]) trendMap[year][area] = 0;

            trendMap[year][area] += 1;
        });

        const areas = Object.values(areaMap).map(a => ({
            ...a,
            avgFee: a.students ? Math.round(a.totalFees / a.students) : 0
        }));

        const trends = Object.keys(trendMap)
            .sort()
            .map(year => ({
                year: Number(year),
                areas: trendMap[year]
            }));

        res.json({
            areas,
            trends
        });

    } catch (err) {
        console.error("Executive Area Dashboard Error:", err);
        res.status(500).json({ error: err.message });
    }
};
