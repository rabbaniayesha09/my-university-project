const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { Parser } = require('json2csv');
const { sendPayrollEmail } = require('../utils/mailer'); // optional

// Helper: generate series same as buildRevenueExpenseSeries() used elsewhere
async function generateMonthlyRevenueCSV(months = 12) {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

    const payments = await prisma.payment.findMany({
        where: { paymentDate: { gte: startDate } },
        select: { amountPaid: true, paymentDate: true },
    });
    const expenses = await prisma.expense.findMany({
        where: { date: { gte: startDate } },
        select: { amount: true, date: true },
    });

    const map = new Map();
    function keyForDate(d) { const y = d.getFullYear(); const m = d.getMonth() + 1; return `${y}-${m}`; }

    for (const p of payments) {
        const k = keyForDate(new Date(p.paymentDate));
        const v = map.get(k) || { revenue: 0, expense: 0 };
        v.revenue += Number(p.amountPaid || 0);
        map.set(k, v);
    }
    for (const e of expenses) {
        const k = keyForDate(new Date(e.date));
        const v = map.get(k) || { revenue: 0, expense: 0 };
        v.expense += Number(e.amount || 0);
        map.set(k, v);
    }

    const series = [];
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const k = `${y}-${m}`;
        const val = map.get(k) || { revenue: 0, expense: 0 };
        series.push({ year: y, month: m, revenue: val.revenue, expense: val.expense });
    }

    // ensure folder
    const dir = path.join(__dirname, '../../exports/reports');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const filename = `monthly_revenue_${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, '0')}.csv`;
    const filepath = path.join(dir, filename);

    const parser = new Parser({ fields: ['year', 'month', 'revenue', 'expense'] });
    const csv = parser.parse(series);
    fs.writeFileSync(filepath, csv, 'utf8');

    console.log('✅ Monthly report saved:', filepath);

    // optional: email to finance
    // await sendPayrollEmail({ to: 'finance@college.com', subject: 'Monthly Revenue Report', text: 'Attached', attachments: [{ filename, path: filepath }] });

    return filepath;
}

// Cron schedule: Run once per month (1st at 01:00)
// CRON: minute hour day month weekday => '0 1 1 * *'
cron.schedule('0 1 1 * *', async () => {
    try {
        console.log('Running monthly report job...');
        await generateMonthlyRevenueCSV(12);
    } catch (e) { console.error('Monthly report job failed', e); }
});

// also export helper to call manually from other code/tests
module.exports = { generateMonthlyRevenueCSV };
