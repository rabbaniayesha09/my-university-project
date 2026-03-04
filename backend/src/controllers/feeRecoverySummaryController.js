const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getRecoverySummary = async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        // 1. Total challan amount generated this month
        const monthExpected = await prisma.feeChallan.aggregate({
            _sum: { amount: true },
            where: { dueDate: { gte: startOfMonth, lte: endOfMonth } }
        });

        // 2. Total paid this month
        const monthCollected = await prisma.payment.aggregate({
            _sum: { amountPaid: true },
            where: { paymentDate: { gte: startOfMonth, lte: endOfMonth } }
        });

        // 3. Total overdue payments
        const overdue = await prisma.feeChallan.aggregate({
            _sum: { amount: true },
            where: {
                status: { not: 'PAID' },
                dueDate: { lt: new Date() }
            }
        });

        const expected = monthExpected._sum.amount || 0;
        const collected = monthCollected._sum.amountPaid || 0;
        const overdueAmt = overdue._sum.amount || 0;

        const recoveryRate = expected === 0 ? 0 : Math.round((collected / expected) * 100);

        res.json({
            monthExpected: expected,
            monthCollected: collected,
            overdueAmount: overdueAmt,
            recoveryRate: recoveryRate,
        });
    } catch (error) {
        console.error("Fee Recovery Summary Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
