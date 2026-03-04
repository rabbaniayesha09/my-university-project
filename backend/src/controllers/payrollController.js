const { PrismaClient } = require("@prisma/client");
const { generatePayrollPDF } = require("../utils/pdfGenerator");
const { sendPayrollEmail } = require("../utils/mailer");
const { sendNotification } = require('../services/notificationService');

const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");



const prisma = new PrismaClient();

// CREATE payroll
exports.createPayroll = async (req, res) => {
    try {
        const { staffId, month, year, basicSalary, allowances, deductions, totalSalary } = req.body;
        const payroll = await prisma.payroll.create({
            data: { staffId, month, year, basicSalary, allowances, deductions, totalSalary }
        });
        res.status(201).json(payroll);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET all payrolls
exports.getAllPayrolls = async (req, res) => {
    try {
        const payrolls = await prisma.payroll.findMany({
            include: { staff: true },
            orderBy: { createdAt: "desc" }
        });
        res.json(payrolls);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET by ID
exports.getPayrollById = async (req, res) => {
    try {
        const { id } = req.params;
        const payroll = await prisma.payroll.findUnique({ where: { id: Number(id) }, include: { staff: true } });
        res.json(payroll);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// UPDATE payroll
exports.updatePayroll = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        const payroll = await prisma.payroll.update({ where: { id: Number(id) }, data });
        res.json(payroll);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// MARK as Paid (Enhancement: Add Expense)
exports.markAsPaid = async (req, res) => {
    try {
        const { id } = req.params;
        const payroll = await prisma.payroll.update({
            where: { id: Number(id) },
            data: { paid: true, paidAt: new Date() },
            include: { staff: true }

        });



        // Create corresponding expense automatically
        await prisma.expense.create({
            data: {
                category: "Salary",
                amount: payroll.totalSalary,
                description: `Salary for ${payroll.staffId} - ${payroll.month}/${payroll.year}`,
                date: payroll.paidAt,
                createdById: 1 // admin ID (adjust as needed)
            }
        });
        // 🔔 Send auto-notification to staff when payroll is marked as paid
        await sendNotification(
            payroll.staffId,
            "Payroll Paid",
            `Your payroll for ${payroll.month}/${payroll.year} has been approved and marked as paid.`
        );
        console.log(`✅ Notification sent to user ${payroll.staffId}: Payroll Paid`);

        // after payroll update:
        //if (updatedPayroll.status === 'approved') {
        //await sendNotification(
        // updatedPayroll.staffId,  // the user/staff receiving payroll
        // "Payroll Approved",
        // `Your payroll for ${updatedPayroll.month} has been approved by the admin.`
        //);
        // }
        // after payroll update:
        if (payroll.status === 'approved') {
            await sendNotification(
                payroll.staffId,
                "Payroll Approved",
                `Your payroll for ${payroll.month} has been approved by the admin.`
            );
        }

        // 3️⃣ Generate PDF
        const pdfPath = await generatePayrollPDF(payroll, payroll.staff);
        // 3.1️⃣ Send payroll email to staff (non-blocking idea below)
        try {
            // ensure staff has an email
            //const recipientEmail = payroll.staff?.user?.email;
            const recipientEmail = payroll.staff?.email;

            if (recipientEmail) {
                const result = await sendPayrollEmail({
                    to: recipientEmail,
                    staffName: payroll.staff.name,
                    payroll,
                    pdfPath, // attach generated file
                });
                // optional: log preview url for development
                if (result.previewUrl) {
                    console.log("Ethereal preview URL:", result.previewUrl);
                }
            } else {
                console.warn("No staff email found for payroll id", payroll.id);
            }
        } catch (mailErr) {
            console.error("Failed to send payroll email:", mailErr);
            // do NOT fail the whole request — we already completed DB updates
        }

        //res.json({
        return res.status(200).json({
            payroll,
            message: "Payroll marked as paid, expense recorded & PDF generated.",
            pdfPath, // return path so frontend can download
        });
    } catch (error) {
        console.error("❌ Error in markAsPaid:", error);
        res.status(500).json({ error: error.message });
    }
};

// MARK ALL as Paid for a month/year + Expenses + PDFs
exports.markAllAsPaid = async (req, res) => {
    try {
        const { month, year } = req.body;

        if (!month || !year) {
            return res.status(400).json({ error: "Please provide month and year." });
        }

        const payrolls = await prisma.payroll.findMany({
            where: { month: Number(month), year: Number(year), paid: false },
            include: { staff: true },
        });

        if (payrolls.length === 0) {
            return res.status(404).json({ message: "No unpaid payrolls found." });
        }

        const results = [];

        for (const payroll of payrolls) {
            const updated = await prisma.payroll.update({
                where: { id: payroll.id },
                data: { paid: true, paidAt: new Date() },
                include: { staff: true },
            });

            await prisma.expense.create({
                data: {
                    category: "Salary",
                    amount: updated.totalSalary,
                    description: `Salary for ${updated.staff.name || updated.staffId} - ${updated.month}/${updated.year}`,
                    date: updated.paidAt,
                    createdById: 1,
                },
            });
            // 🔔 Auto-notification for each staff
            await sendNotification(
                updated.staffId.userId,
                "Payroll Paid",
                `Your payroll for ${updated.month}/${updated.year} has been marked as paid.`
            );


            const pdfPath = await generatePayrollPDF(updated, updated.staff);
            results.push({ payroll: updated, pdfPath });
        }

        res.json({
            message: `Paid ${results.length} payroll(s) for ${month}/${year}.`,
            results,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};



// MONTHLY PAYROLL REPORT PDF
exports.generateMonthlyPayrollReport = async (req, res) => {
    try {
        const { month, year } = req.query;

        if (!month || !year) {
            return res.status(400).json({ error: "Please provide month and year." });
        }

        const payrolls = await prisma.payroll.findMany({
            where: { month: Number(month), year: Number(year) },
            include: { staff: true },
            orderBy: { staffId: "asc" },
        });

        if (payrolls.length === 0) {
            return res.status(404).json({ message: "No payrolls found for this month/year." });
        }

        let content = `Payroll Report - ${month}/${year}\n\n`;
        let totalPaid = 0;
        let totalPending = 0;

        for (const p of payrolls) {
            content += `Staff: ${p.staff.name || p.staffId}, Total Salary: ${p.totalSalary}, Paid: ${p.paid}\n`;
            if (p.paid) totalPaid += p.totalSalary;
            else totalPending += p.totalSalary;
        }

        content += `\nTotal Paid: ${totalPaid}\nTotal Pending: ${totalPending}\n`;

        const pdfsDir = path.join(__dirname, "..", "pdfs");
        if (!fs.existsSync(pdfsDir)) fs.mkdirSync(pdfsDir);

        const filePath = path.join(pdfsDir, `PayrollReport_${month}_${year}.txt`);
        fs.writeFileSync(filePath, content);

        res.json({ message: "Monthly payroll report generated.", pdfPath: filePath });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE payroll
exports.deletePayroll = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.payroll.delete({ where: { id: Number(id) } });
        res.json({ message: "Payroll deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// ======== PAYROLL SUMMARY =========
exports.getPayrollSummary = async (req, res) => {
    try {
        const totalEmployees = await prisma.payroll.count();
        const paidCount = await prisma.payroll.count({ where: { paid: true } });
        const unpaidCount = totalEmployees - paidCount;

        const totalPaidAmount = await prisma.payroll.aggregate({
            _sum: { totalSalary: true },
            where: { paid: true },
        });

        const totalPendingAmount = await prisma.payroll.aggregate({
            _sum: { totalSalary: true },
            where: { paid: false },
        });

        res.json({
            totalEmployees,
            paidCount,
            unpaidCount,
            totalPaidAmount: totalPaidAmount._sum.totalSalary || 0,
            totalPendingAmount: totalPendingAmount._sum.totalSalary || 0,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ======== FILTER PAYROLL BY MONTH/YEAR =========
exports.filterPayroll = async (req, res) => {
    try {
        const { month, year } = req.query;

        if (!month || !year) {
            return res.status(400).json({ error: "Please provide month and year." });
        }

        const payrolls = await prisma.payroll.findMany({
            where: {
                month: Number(month),
                year: Number(year),
            },
            include: { staff: true },
            orderBy: { createdAt: "desc" },
        });

        if (payrolls.length === 0) {
            return res.status(404).json({ message: "No payrolls found for given month/year." });
        }

        res.json(payrolls);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// ===== PAYROLL DASHBOARD / ANALYTICS =====
exports.getPayrollAnalytics = async (req, res) => {
    try {
        const totalPayrolls = await prisma.payroll.count();
        const totalPaid = await prisma.payroll.count({ where: { paid: true } });
        const totalUnpaid = totalPayrolls - totalPaid;

        const totalAmountPaid = await prisma.payroll.aggregate({
            _sum: { totalSalary: true },
            where: { paid: true },
        });

        const totalAmountPending = await prisma.payroll.aggregate({
            _sum: { totalSalary: true },
            where: { paid: false },
        });

        const avgSalary = await prisma.payroll.aggregate({
            _avg: { totalSalary: true },
        });

        res.json({
            totalPayrolls,
            totalPaid,
            totalUnpaid,
            totalAmountPaid: totalAmountPaid._sum.totalSalary || 0,
            totalAmountPending: totalAmountPending._sum.totalSalary || 0,
            averageSalary: avgSalary._avg.totalSalary || 0,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// ===== PAYROLL COST ANALYTICS (Monthly Trend) =====
exports.getMonthlyPayrollCost = async (req, res) => {
    try {
        const payrollData = await prisma.payroll.groupBy({
            by: ['year', 'month'],
            _sum: { totalSalary: true },
            orderBy: [{ year: 'asc' }, { month: 'asc' }],
        });

        const formatted = payrollData.map(p => ({
            month: p.month,
            year: p.year,
            totalCost: p._sum.totalSalary || 0,
        }));

        res.json(formatted);
    } catch (error) {
        console.error('Error fetching payroll cost analytics:', error);
        res.status(500).json({ error: 'Failed to fetch payroll cost analytics' });
    }
};
// ===== PAYROLL COST ANALYTICS (Monthly Trend) =====
exports.getMonthlyPayrollCost = async (req, res) => {
    try {
        const payrollData = await prisma.payroll.groupBy({
            by: ['year', 'month'],
            _sum: { totalSalary: true },
            orderBy: [{ year: 'asc' }, { month: 'asc' }],
        });

        const formatted = payrollData.map(p => ({
            month: p.month,
            year: p.year,
            totalCost: p._sum.totalSalary || 0,
        }));

        res.json(formatted);
    } catch (error) {
        console.error('Error fetching payroll cost analytics:', error);
        res.status(500).json({ error: 'Failed to fetch payroll cost analytics' });
    }
};

// ===== EXPORT PAYROLL (Excel or CSV) =====
exports.exportPayroll = async (req, res) => {
    try {
        const format = req.query.format || "excel"; // 'excel' or 'csv'
        const payrolls = await prisma.payroll.findMany({
            include: { staff: true },
            orderBy: { createdAt: "desc" },
        });

        if (payrolls.length === 0) {
            return res.status(404).json({ message: "No payroll records found." });
        }

        // Create workbook & worksheet
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Payroll Report");

        // Define columns
        worksheet.columns = [
            { header: "ID", key: "id", width: 6 },
            { header: "Staff Name", key: "staffName", width: 20 },
            { header: "Month", key: "month", width: 10 },
            { header: "Year", key: "year", width: 10 },
            { header: "Basic Salary", key: "basicSalary", width: 15 },
            { header: "Allowances", key: "allowances", width: 15 },
            { header: "Deductions", key: "deductions", width: 15 },
            { header: "Total Salary", key: "totalSalary", width: 15 },
            { header: "Paid", key: "paid", width: 10 },
            { header: "Paid At", key: "paidAt", width: 20 },
        ];

        // Add data rows
        payrolls.forEach(p => {
            worksheet.addRow({
                id: p.id,
                staffName: p.staff?.name || "N/A",
                month: p.month,
                year: p.year,
                basicSalary: p.basicSalary,
                allowances: p.allowances,
                deductions: p.deductions,
                totalSalary: p.totalSalary,
                paid: p.paid ? "Yes" : "No",
                paidAt: p.paidAt ? new Date(p.paidAt).toLocaleString() : "-",
            });
        });

        // Make directory if not exists
        const exportDir = path.join(__dirname, "..", "exports");
        if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir);

        // Create file name
        const filePath =
            format === "csv"
                ? path.join(exportDir, "Payroll_Report.csv")
                : path.join(exportDir, "Payroll_Report.xlsx");

        // Write to file
        if (format === "csv") {
            await workbook.csv.writeFile(filePath);
        } else {
            await workbook.xlsx.writeFile(filePath);
        }

        res.json({
            message: `Payroll report exported as ${format.toUpperCase()}`,
            filePath,
        });
    } catch (error) {
        console.error("Error exporting payroll:", error);
        res.status(500).json({ error: "Failed to export payroll data." });
    }
};

