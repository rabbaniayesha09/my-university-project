// src/controllers/feeRecoveryController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { Parser } = require('json2csv');
const { sendNotification } = require('../services/notificationService');
const { sendPayrollEmail } = require('../utils/mailer'); // adjust if needed

// GET unpaid challans (for recovery panel)
exports.getPending = async (req, res) => {
    try {
        const monthsOverdue = parseInt(req.query.monthsOverdue || '1', 10);
        const limit = parseInt(req.query.limit || '100', 10);
        const exportType = req.query.export;

        const cutoff = new Date();
        cutoff.setMonth(cutoff.getMonth() - monthsOverdue);

        const rows = await prisma.feeChallan.findMany({
            where: {
                status: { not: 'PAID' },
                dueDate: { lte: cutoff },
            },
            include: {
                student: { include: { user: true } }
            },
            orderBy: { dueDate: 'asc' },
            take: limit,
        });

        const mapped = rows.map(r => ({
            challanId: r.id,
            studentId: r.studentId,
            studentName: r.student?.user?.name || null,
            enrollmentNo: r.student?.enrollmentNo || null,
            program: r.student?.program || null,
            dueDate: r.dueDate,
            amount: r.amount,
            status: r.status,
            email: r.student?.user?.email || null,
        }));

        if (exportType === 'csv') {
            const parser = new Parser();
            const csv = parser.parse(mapped);
            res.header('Content-Type', 'text/csv');
            res.attachment(`pending_challans_${Date.now()}.csv`);
            return res.send(csv);
        }

        return res.json({ count: mapped.length, rows: mapped });
    } catch (err) {
        console.error('Fee Recovery error:', err);
        return res.status(500).json({ error: err.message });
    }
};

// Send reminder
exports.sendReminder = async (req, res) => {
    try {
        const { studentId, message, method } = req.body;
        if (!studentId || !message)
            return res.status(400).json({ error: 'studentId and message required' });

        const student = await prisma.studentProfile.findUnique({
            where: { id: Number(studentId) },
            include: { user: true },
        });

        if (!student) return res.status(404).json({ error: 'Student not found' });

        // internal notification
        await sendNotification(student.userId, 'Fee Reminder', message);

        // Email reminder
        if (!method || method === 'email' || method === 'both') {
            await sendPayrollEmail({
                to: student.user.email,
                subject: 'Fee Reminder',
                html: `<p>${message}</p>`
            });
        }
        // ⭐ NEW: Log this reminder
        await prisma.feeReminderLog.create({
            data: {
                studentId: Number(studentId),
                challanId: challanId ? Number(challanId) : null,
                message,
                method: method || 'email',
                sentAt: new Date(),
                sentBy: req.user.id, // admin user
            }
        });


        return res.json({ message: 'Reminder sent successfully' });
    } catch (err) {
        console.error('Reminder error:', err);
        return res.status(500).json({ error: err.message });
    }
};
// ---------- RECOVERY SUMMARY (ADMIN BUSINESS OVERVIEW) ----------
exports.getRecoverySummary = async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        // Total challan amount generated this month
        const monthExpected = await prisma.feeChallan.aggregate({
            _sum: { amount: true },
            where: { dueDate: { gte: startOfMonth, lte: endOfMonth } }
        });

        // Total collected this month
        const monthCollected = await prisma.payment.aggregate({
            _sum: { amountPaid: true },
            where: { paymentDate: { gte: startOfMonth, lte: endOfMonth } }
        });

        // Total overdue payments
        const overdue = await prisma.feeChallan.aggregate({
            _sum: { amount: true },
            where: {
                status: { not: 'PAID' },
                dueDate: { lt: now }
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
exports.getReminderLogs = async (req, res) => {
    try {
        const rows = await prisma.feeReminderLog.findMany({
            orderBy: { sentAt: 'desc' },
            take: 200,
            include: {
                student: { select: { id: true, enrollmentNo: true, program: true, user: { select: { name: true, email: true } } } },
                challan: true,
                admin: { select: { id: true, name: true, email: true } }
            }
        });
        return res.json({ count: rows.length, rows });
    } catch (err) {
        console.error('getReminderLogs error:', err);
        return res.status(500).json({ error: err.message });
    }
};

