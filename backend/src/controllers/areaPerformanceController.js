const { PrismaClient } = require("@prisma/client");
const { Parser } = require("json2csv");

const prisma = new PrismaClient();

exports.getAreaPerformance = async (req, res) => {
    try {
        const { program, year } = req.query;

        const students = await prisma.studentProfile.findMany({
            where: {
                area: { not: null },
                ...(program && { program })
            },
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
                    totalFees: 0
                };
            }

            map[area].students += 1;

            const paid = s.FeeChallan.reduce(
                (sum, f) => sum + Number(f.amount || 0),
                0
            );

            map[area].totalFees += paid;
        });

        const result = Object.values(map)
            .map(a => ({
                ...a,
                avgFee: a.students ? Math.round(a.totalFees / a.students) : 0
            }))
            .sort((a, b) => b.totalFees - a.totalFees);
        const exportType = req.query.export;

        if (exportType === "csv") {
            const fields = ["area", "students", "totalFees", "avgFee"];
            const parser = new Parser({ fields });
            const csv = parser.parse(result);

            res.header("Content-Type", "text/csv");
            res.attachment(`area_performance_${year || "ALL"}.csv`);
            return res.send(csv);
        }

        res.json({
            year: year || "ALL",
            performance: result
        });

    } catch (err) {
        console.error("Area Performance Error:", err);
        res.status(500).json({ error: err.message });
    }
};
