const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAreaStudentTrends = async (req, res) => {
    try {
        const students = await prisma.studentProfile.findMany({
            where: {
                area: { not: null }
            },
            select: {
                area: true,
                user: {
                    select: {
                        createdAt: true
                    }
                }
            }
        });

        const map = {};

        students.forEach(s => {
            const area = s.area.trim();
            const year = new Date(s.user.createdAt).getFullYear();

            if (!map[year]) map[year] = {};
            if (!map[year][area]) map[year][area] = 0;

            map[year][area] += 1;
        });

        const trend = Object.keys(map)
            .sort()
            .map(year => ({
                year: Number(year),
                areas: map[year]
            }));

        res.json({ trend });

    } catch (err) {
        console.error("Area Student Trend Error:", err);
        res.status(500).json({ error: err.message });
    }
};
