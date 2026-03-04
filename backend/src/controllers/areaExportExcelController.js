const ExcelJS = require("exceljs");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.exportAreaPerformanceExcel = async (req, res) => {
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

        const rows = Object.values(map).map(a => ({
            area: a.area,
            students: a.students,
            totalFees: a.totalFees,
            avgFee: a.students ? Math.round(a.totalFees / a.students) : 0
        }));

        // ================= EXCEL =================
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Area Performance");

        sheet.columns = [
            { header: "Area", key: "area", width: 25 },
            { header: "Students", key: "students", width: 15 },
            { header: "Total Fees", key: "totalFees", width: 18 },
            { header: "Average Fee", key: "avgFee", width: 18 }
        ];

        // Header style
        sheet.getRow(1).eachCell(cell => {
            cell.font = { bold: true };
            cell.alignment = { vertical: "middle", horizontal: "center" };
            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" }
            };
        });

        // Data rows
        rows.forEach(row => {
            const r = sheet.addRow(row);
            r.eachCell(cell => {
                cell.border = {
                    top: { style: "thin" },
                    left: { style: "thin" },
                    bottom: { style: "thin" },
                    right: { style: "thin" }
                };
            });
        });

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=area-performance.xlsx"
        );

        await workbook.xlsx.write(res);
        res.end();

    } catch (err) {
        console.error("Excel Export Error:", err);
        res.status(500).json({ error: err.message });
    }
};
