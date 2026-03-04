const PDFDocument = require("pdfkit");
const fs = require("fs");

const generatePayrollPDF = (payroll, staff) => {
    const doc = new PDFDocument();
    const filePath = `./pdfs/payroll_${payroll.id}.pdf`;

    // Ensure folder exists
    if (!fs.existsSync("./pdfs")) fs.mkdirSync("./pdfs");

    doc.pipe(fs.createWriteStream(filePath));

    doc.fontSize(20).text("University Payroll Slip", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Staff: ${staff.name} (ID: ${staff.id})`);
    doc.text(`Month/Year: ${payroll.month}/${payroll.year}`);
    doc.text(`Basic Salary: ${payroll.basicSalary}`);
    doc.text(`Allowances: ${payroll.allowances}`);
    doc.text(`Deductions: ${payroll.deductions}`);
    doc.text(`Total Salary: ${payroll.totalSalary}`);
    doc.text(`Paid At: ${payroll.paidAt}`);

    doc.end();
    return filePath;
};

module.exports = { generatePayrollPDF };
