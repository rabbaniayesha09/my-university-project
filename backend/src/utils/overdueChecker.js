// src/utils/overdueChecker.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runOverdueCheck() {
    const now = new Date();

    const toUpdate = await prisma.feeChallan.findMany({
        where: {
            dueDate: { lt: now },
            status: { in: ['unpaid', 'UNPAID', 'pending_verification', 'PENDING_VERIFICATION'] }
        },
        select: { id: true }
    });

    if (toUpdate.length === 0) {
        return { updatedCount: 0, updatedIds: [] };
    }

    const ids = toUpdate.map(c => c.id);

    const updated = await prisma.feeChallan.updateMany({
        where: { id: { in: ids } },
        data: { status: 'overdue' }
    });

    return { updatedCount: updated.count, updatedIds: ids };
}

module.exports = { runOverdueCheck };
