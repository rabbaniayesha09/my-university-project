// src/utils/overdueChecker.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Run overdue check: mark fee challans as OVERDUE when dueDate < now and status is unpaid/pending
 * Returns an object with counts and list of updated challan ids.
 */
async function runOverdueCheck() {
    const now = new Date();

    // Find challans that should be marked overdue
    const toUpdate = await prisma.feeChallan.findMany({
        where: {
            dueDate: { lt: now },
            status: { in: ['UNPAID', 'unpaid', 'PENDING_VERIFICATION', 'pending_verification'] }
        },
        select: { id: true }
    });

    if (toUpdate.length === 0) {
        return { updatedCount: 0, updatedIds: [] };
    }

    const ids = toUpdate.map(c => c.id);

    // Update statuses in one query
    const updated = await prisma.feeChallan.updateMany({
        where: { id: { in: ids } },
        data: { status: 'OVERDUE' }
    });

    return { updatedCount: updated.count, updatedIds: ids };
}

module.exports = { runOverdueCheck };
