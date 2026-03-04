// src/controllers/payrollAnalyticsController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ✅ Payroll Summary: total paid/unpaid salary for a specific month/year
exports.getPayrollSummary = async (req, res) => {
    try {
        const month = Number(req.query.month);
        const year = Number(req.query.year);

        if (!month || !year) {
            return res.status(400).json({ error: "Please provide valid month and year" });
        }

        const paidAgg = await prisma.payroll.aggregate({
            _sum: { totalSalary: true },
            where: { paid: true, month, year }
        });

        const unpaidAgg = await prisma.payroll.aggregate({
            _sum: { totalSalary: true },
            where: { paid: false, month, year }
        });

        const paidCount = await prisma.payroll.count({
            where: { paid: true, month, year }
        });

        const unpaidCount = await prisma.payroll.count({
            where: { paid: false, month, year }
        });

        const totalCount = paidCount + unpaidCount;

        const paidPercent = totalCount ? ((paidCount / totalCount) * 100).toFixed(2) : 0;
        const unpaidPercent = totalCount ? ((unpaidCount / totalCount) * 100).toFixed(2) : 0;

        res.json({
            month,
            year,
            totalPaidAmount: paidAgg._sum.totalSalary || 0,
            totalUnpaidAmount: unpaidAgg._sum.totalSalary || 0,
            paidCount,
            unpaidCount,
            paidPercent,
            unpaidPercent
        });

    } catch (error) {
        console.error("Error in getPayrollSummary:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
