const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAreaRisk = async (req, res) => {
    try {
        const { program } = req.query;

        const students = await prisma.studentProfile.findMany({
            where: {
                area: { not: null },
                ...(program && { program })
            },
            include: {
                FeeChallan: {
                    where: {
                        status: { in: ["UNPAID", "PENDING_VERIFICATION"] }
                    },
                    select: { id: true }
                }
            }
        });

        const map = {};

        students.forEach(s => {
            const area = s.area.trim();

            if (!map[area]) {
                map[area] = {
                    area,
                    totalStudents: 0,
                    atRiskStudents: 0
                };
            }

            map[area].totalStudents += 1;

            if (s.FeeChallan.length > 0) {
                map[area].atRiskStudents += 1;
            }
        });

        const result = Object.values(map).map(a => {
            let riskLevel = "LOW";

            const ratio = a.atRiskStudents / a.totalStudents;

            if (ratio >= 0.5) riskLevel = "HIGH";
            else if (ratio >= 0.25) riskLevel = "MEDIUM";

            return { ...a, riskLevel };
        });

        res.json({ risk: result });

    } catch (err) {
        console.error("Area Risk Error:", err);
        res.status(500).json({ error: err.message });
    }
};
