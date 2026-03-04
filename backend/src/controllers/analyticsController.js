// src/controllers/analyticsController.js
const cache = require('../utils/cache');
console.log("CACHE DEBUG TYPE:", typeof cache, cache);

const ExcelJS = require('exceljs');
const { Parser } = require('json2csv');
const fs = require('fs');

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Build a Prisma `where` object for payments/feeChallan queries using query params.
 * Supported filters: department, semester, program, studentId, teacherId, month, year
 */
function buildPaymentFilters(query) {
    const { department, semester, program, studentId, teacherId } = query;
    const where = {};

    // Payments are linked to FeeChallan -> studentProfile -> user etc.
    // We'll filter on feeChallan relation via nested where.
    const feeChallanWhere = {};

    if (department) {
        // course/department filtering often applies to feeStructure or student.program.
        // We'll filter students by program/department via studentProfile.program
        feeChallanWhere.student = {
            program: department
        };
    }

    if (program) {
        feeChallanWhere.student = { ...(feeChallanWhere.student || {}), program };
    }

    if (semester) {
        // If your studentProfile stores semester as int/string, convert accordingly if needed
        const semVal = isNaN(Number(semester)) ? semester : Number(semester);
        feeChallanWhere.student = { ...(feeChallanWhere.student || {}), semester: semVal };
    }

    if (studentId) {
        feeChallanWhere.studentId = Number(studentId);
    }

    if (teacherId) {
        // If you want payments related to classes handled by teacher, add custom logic later.
        // Placeholder: no direct mapping here unless your schema links payments->course->teacher.
    }

    if (Object.keys(feeChallanWhere).length) {
        where.feeChallan = { some: feeChallanWhere }; // if payments model had relation array — otherwise use nested where below per your schema
        // But your Payment has `feeChallan` single relation, so:
        where.feeChallan = { ...feeChallanWhere };
    }

    return where;
}


/**
 * GET /api/analytics/payments/summary
 * High-level counts and sums.
 */
exports.getPaymentsSummary = async (req, res) => {
    try {
        // total challans, paid challans, unpaid challans
        const totalChallans = await prisma.feeChallan.count();
        const paidChallans = await prisma.feeChallan.count({ where: { status: 'PAID' } });
        const unpaidChallans = totalChallans - paidChallans;

        // total collected (from payments) and outstanding (sum of unpaid challan amounts)
        const collectedAgg = await prisma.payment.aggregate({ _sum: { amountPaid: true } });
        const outstandingAgg = await prisma.feeChallan.aggregate({
            _sum: { amount: true },
            where: { status: { not: 'PAID' } }
        });

        res.json({
            totalChallans,
            paidChallans,
            unpaidChallans,
            collectedAmount: Number(collectedAgg._sum.amountPaid || 0),
            outstandingAmount: Number((outstandingAgg._sum.amount || 0) - 0) // explicit number
        });
    } catch (err) {
        console.error('getPaymentsSummary error:', err);
        res.status(500).json({ error: err.message });
    }
};


/**
 * GET /api/analytics/payments/monthly?months=12
 * Returns total revenue per month for the last N months (default 12)
 */
exports.getMonthlyRevenue = async (req, res) => {
    try {
        const months = parseInt(req.query.months || '12', 10);
        const exportType = req.query.export;
        if (isNaN(months) || months <= 0) {
            return res.status(400).json({ error: 'Invalid months parameter' });
        }
        // check cache first
        const cacheKey = `monthlyRevenue_${months}_${Buffer.from(JSON.stringify(req.query || {})).toString('base64')}`;
        const cached = cache.get(cacheKey);
        if (cached && !exportType) {
            console.log('✅ Served from cache');
            return res.json(cached);
        }
        // Calculate date range for last N months
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

        // Fetch all payments within that range
        const payments = await prisma.payment.findMany({
            where: { paymentDate: { gte: startDate } },
            select: { amountPaid: true, paymentDate: true },
        });

        // Group payments manually by year and month
        const map = new Map();

        for (const p of payments) {
            const d = p.paymentDate;
            const y = d.getFullYear();
            const m = d.getMonth() + 1; // month is 0-indexed
            const key = `${y}-${m}`;
            map.set(key, (map.get(key) || 0) + p.amountPaid);
        }

        // Build result for last N months (include months with 0)
        const series = [];
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const y = d.getFullYear();
            const m = d.getMonth() + 1;
            const key = `${y}-${m}`;
            series.push({
                year: y,
                month: m,
                total: map.get(key) || 0,
            });
        }
        // save in cache
        cache.set(cacheKey, series);

        // export handling
        if (exportType === 'csv') {
            const parser = new Parser();
            const csv = parser.parse(series);
            res.header('Content-Type', 'text/csv');
            res.attachment('monthly_revenue.csv');
            return res.send(csv);
        }

        // ✅ Export handling (CSV or Excel)
        if (exportType === 'csv') {
            const parser = new Parser({ fields: ['year', 'month', 'total'] });
            const csv = parser.parse(series);
            res.header('Content-Type', 'text/csv');
            res.attachment(`monthly_revenue_${Date.now()}.csv`);
            return res.send(csv);
        }

        if (exportType === 'excel') {
            const workbook = new ExcelJS.Workbook();
            const sheet = workbook.addWorksheet('Monthly Revenue');
            sheet.columns = [
                { header: 'Year', key: 'year', width: 10 },
                { header: 'Month', key: 'month', width: 10 },
                { header: 'Total Revenue', key: 'total', width: 20 },
            ];
            sheet.addRows(series);
            res.setHeader(
                'Content-Disposition',
                'attachment; filename="monthly_revenue.xlsx"'
            );
            res.setHeader(
                'Content-Type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );
            await workbook.xlsx.write(res);
            return res.end();
        }

        res.json(series);
    } catch (err) {
        console.error('getMonthlyRevenue error:', err);
        res.status(500).json({ error: err.message });
    }
};



exports.getTopDebtors = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit || '10', 10);

        // Summarize unpaid amounts per studentId (from feeChallan)
        const raw = await prisma.feeChallan.groupBy({
            by: ['studentId'],
            where: { status: { not: 'PAID' } },
            _sum: { amount: true },
            orderBy: { _sum: { amount: 'desc' } },
        });

        // resolve student names (do a single query, map)
        const studentIds = raw.map(r => r.studentId).filter(Boolean);
        const students = studentIds.length
            ? await prisma.studentProfile.findMany({
                where: { id: { in: studentIds } },
                select: {
                    id: true,
                    userId: true,
                    user: {
                        select: { name: true }, // ✅ get name from User relation
                    },
                    program: true, // optional: helpful for analytics
                    semester: true, // optional
                },
            })
            : [];

        const mapped = raw.slice(0, limit).map(r => {
            const s = students.find(st => st.id === r.studentId);
            return {
                studentId: r.studentId,
                studentName: s ? (s.user ? s.user.name : null) : null,
                userId: s ? s.userId : null,
                unpaidTotal: Number(r._sum.amount || 0),
            };
        });

        res.json(mapped);
    } catch (err) {
        console.error('getTopDebtors error:', err);
        res.status(500).json({ error: err.message });
    }
};

/**
 * GET /api/analytics/payments/aging?buckets=30,60,90
 * Aging report of unpaid challans grouped by age buckets
 */
exports.getAgingReport = async (req, res) => {
    try {
        const bucketQuery = req.query.buckets || '30,60,90';
        const buckets = bucketQuery.split(',').map(v => parseInt(v, 10)).filter(Boolean).sort((a, b) => a - b);
        if (buckets.length === 0) return res.status(400).json({ error: 'invalid buckets' });

        // fetch unpaid challans
        const challans = await prisma.feeChallan.findMany({
            where: { status: { not: 'PAID' } },
            select: { id: true, studentId: true, amount: true, dueDate: true },
        });

        const now = new Date();
        const bucketsResult = buckets.map((b, idx) => ({
            label: idx === 0 ? `0-${b} days` : `${buckets[idx - 1] + 1}-${b} days`,
            range: b,
            totalAmount: 0,
            count: 0
        }));
        const overLabel = `>${buckets[buckets.length - 1]} days`;
        const over = { label: overLabel, totalAmount: 0, count: 0 };

        challans.forEach(c => {
            const due = c.dueDate ? new Date(c.dueDate) : null;
            const ageDays = due ? Math.floor((now - due) / (1000 * 60 * 60 * 24)) : 0;
            if (ageDays <= buckets[0]) {
                bucketsResult[0].totalAmount += Number(c.amount);
                bucketsResult[0].count += 1;
            } else {
                let placed = false;
                for (let i = 1; i < buckets.length; i++) {
                    if (ageDays <= buckets[i]) {
                        bucketsResult[i].totalAmount += Number(c.amount);
                        bucketsResult[i].count += 1;
                        placed = true;
                        break;
                    }
                }
                if (!placed) {
                    over.totalAmount += Number(c.amount);
                    over.count += 1;
                }
            }
        });

        res.json({ buckets: bucketsResult, over });
    } catch (err) {
        console.error('getAgingReport error:', err);
        res.status(500).json({ error: err.message });
    }
};
/**
 * GET /api/analytics/monthly/overview?year=2025
 * Executive monthly overview: revenue, expense, payroll, profit
 */
exports.getMonthlyOverview = async (req, res) => {
    try {
        const year = Number(req.query.year) || new Date().getFullYear();

        const months = Array.from({ length: 12 }, (_, i) => ({
            month: i + 1,
            revenue: 0,
            expenses: 0,
            payroll: 0,
            profit: 0
        }));

        // Revenue (PAID Fee Challans)
        const fees = await prisma.feeChallan.findMany({
            where: {
                status: "PAID",
                createdAt: {
                    gte: new Date(`${year}-01-01`),
                    lte: new Date(`${year}-12-31`)
                }
            },
            select: { amount: true, createdAt: true }
        });

        fees.forEach(f => {
            const m = new Date(f.createdAt).getMonth();
            months[m].revenue += Number(f.amount);
        });

        // Expenses
        const expenses = await prisma.expense.findMany({
            where: {
                date: {
                    gte: new Date(`${year}-01-01`),
                    lte: new Date(`${year}-12-31`)
                }
            },
            select: { amount: true, date: true }
        });

        expenses.forEach(e => {
            const m = new Date(e.date).getMonth();
            months[m].expenses += Number(e.amount);
        });

        // Payroll
        const payrolls = await prisma.payroll.findMany({
            where: { year },
            select: { month: true, totalSalary: true }
        });

        payrolls.forEach(p => {
            const m = p.month - 1;
            if (months[m]) {
                months[m].payroll += Number(p.totalSalary);
            }
        });

        // Profit
        months.forEach(m => {
            m.profit = m.revenue - (m.expenses + m.payroll);
        });

        res.json({ year, data: months });

    } catch (error) {
        console.error("Monthly Overview Error:", error);
        res.status(500).json({ error: error.message });
    }
};
