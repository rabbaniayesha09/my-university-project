const { PrismaClient } = require("@prisma/client");
const { Parser } = require("json2csv");

const prisma = new PrismaClient();

exports.exportAreaTrendsCSV = async (req, res) => {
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
                    select: { amount: true }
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

        const data = Object.values(map);

        const parser = new Parser({
            fields: ["area", "students", "totalFeesPaid"]
        });

        const csv = parser.parse(data);

        res.header("Content-Type", "text/csv");
        res.attachment(`area_trends_${year || "ALL"}.csv`);
        res.send(csv);

    } catch (err) {
        console.error("Area Trend Export Error:", err);
        res.status(500).json({ error: err.message });
    }
};
