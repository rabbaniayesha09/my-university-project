const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { Parser } = require('json2csv');

const prisma = new PrismaClient();

async function generateMonthlyRevenueReport() {
    console.log("📊 Generating Monthly Revenue Report...");

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const payments = await prisma.payment.findMany({
        where: { paymentDate: { gte: startDate } },
        select: { amountPaid: true, paymentDate: true },
    });

    // Group manually by year-month
    const map = new Map();
    for (const p of payments) {
        const d = p.paymentDate;
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const key = `${y}-${m}`;
        map.set(key, (map.get(key) || 0) + p.amountPaid);
    }

    const series = [];
    for (let i = 11; i >= 0; i--) {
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

    // Create folder if not exist
    const exportDir = path.join(__dirname, '../../exports/reports');
    if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });

    const filename = path.join(exportDir, `monthly_revenue_${now.getFullYear()}_${now.getMonth() + 1}.csv`);
    const parser = new Parser({ fields: ['year', 'month', 'total'] });
    const csv = parser.parse(series);
    fs.writeFileSync(filename, csv);

    console.log(`✅ Monthly report saved: ${filename}`);
}

// Run once per month (1st of every month at 1 AM)
cron.schedule('0 1 1 * *', () => {
    generateMonthlyRevenueReport();
});
// Add this temporarily at bottom of reportScheduler.js
generateMonthlyRevenueReport();


module.exports = { generateMonthlyRevenueReport };
