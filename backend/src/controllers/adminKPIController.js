const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getAdminKPIs = async (req, res) => {
    try {
        // Revenue
        const revenueAgg = await prisma.payment.aggregate({
            _sum: { amountPaid: true }
        });
        const revenue = Number(revenueAgg._sum.amountPaid || 0);

        // Expenses
        const expenseAgg = await prisma.expense.aggregate({
            _sum: { amount: true }
        });
        const expenses = Number(expenseAgg._sum.amount || 0);

        // Payroll
        const payrollAgg = await prisma.payroll.aggregate({
            _sum: { totalSalary: true }
        });
        const payroll = Number(payrollAgg._sum.totalSalary || 0);

        const netProfit = revenue - expenses - payroll;

        // Counts
        const studentCount = await prisma.studentProfile.count();
        const teacherCount = await prisma.teacherProfile.count();

        // Ratios
        const expenseRatio =
            revenue === 0 ? '0%' : ((expenses / revenue) * 100).toFixed(2) + '%';

        const payrollRatio =
            revenue === 0 ? '0%' : ((payroll / revenue) * 100).toFixed(2) + '%';

        res.json({
            revenue,
            expenses,
            payroll,
            netProfit,
            profitStatus: netProfit >= 0 ? 'PROFIT' : 'LOSS',
            studentCount,
            teacherCount,
            expenseRatio,
            payrollRatio
        });
    } catch (error) {
        console.error('Admin KPI Error:', error);
        res.status(500).json({ error: error.message });
    }
};
