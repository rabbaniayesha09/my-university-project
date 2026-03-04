const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAreaTrends = async (req, res) => {
    try {
        const { year, program } = req.query;

        const whereClause = {
            area: { not: null },
            ...(program && { program })
        };

        const students = await prisma.studentProfile.findMany({
            where: whereClause,
            include: {
                FeeChallan: {
                    where: {
                        status: "PAID",
                        ...(year && {
                            paymentDate: {
                                gte: new Date(`${year}-01-01`),
                                lte: new Date(`${year}-12-31`)
                            }
                        })
                    },
                    select: {
                        amount: true,
                        paymentDate: true
                    }
                }
            }
        });

        const map = {};

        students.forEach(s => {
            const area = s.area.trim();

            if (!map[area]) {
                map[area] = {
                    area,
                    students: 0,
                    totalFeesPaid: 0
                };
            }

            map[area].students += 1;

            const paid = s.FeeChallan.reduce(
                (sum, f) => sum + Number(f.amount || 0),
                0
            );

            map[area].totalFeesPaid += paid;
        });

        res.json({
            year: year || "ALL",
            areas: Object.values(map)
        });

    } catch (err) {
        console.error("Area Trend Error:", err);
        res.status(500).json({ error: err.message });
    }
};
