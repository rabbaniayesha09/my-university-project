// backend/utils/generateChallanPDF.js
const fs = require('fs');
const PDFDocument = require('pdfkit');

function generateChallanPDF(challanData, outputPath) {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    doc.pipe(fs.createWriteStream(outputPath));

    const copies = ['Bank Copy', 'Account Copy', 'Admission Office Copy', 'Student Copy'];

    copies.forEach((copyName, index) => {
        if (index > 0) doc.addPage();

        // ---------- Header ----------
        doc
            .fontSize(16)
            .text('ABC University', { align: 'center' })
            .fontSize(12)
            .text('Islamabad Campus', { align: 'center' })
            .moveDown(0.5)
            .fontSize(14)
            .text('ADMISSION PROCESSING FEE', { align: 'center', underline: true })
            .moveDown(1);

        doc.fontSize(10).text(`Copy: ${copyName}`, { align: 'right' }).moveDown(0.5);

        // ---------- Student Details ----------
        const s = challanData;
        doc
            .fontSize(10)
            .text(`Challan No: ${s.challanNumber}`)
            .text(`Admission Form #: ${s.admissionForm || 'N/A'}`)
            .text(`Student Name: ${s.studentName}`)
            .text(`Program: ${s.program}`)
            .text(`Due Date: ${s.dueDate}`)
            .moveDown(1);

        // ---------- Fee Breakdown ----------
        const fees = [
            { label: 'Tuition Fee', amount: s.tuitionFee },
            { label: 'Library Fee', amount: s.libraryFee },
            { label: 'Lab Fee', amount: s.labFee },
            { label: 'Other Charges', amount: s.miscFee },
        ];
        let total = 0;
        doc.fontSize(11).text('Fee Details:', { underline: true }).moveDown(0.3);

        fees.forEach((fee) => {
            total += fee.amount;
            doc.text(`${fee.label}: Rs. ${fee.amount}`);
        });
        doc.moveDown(0.3);
        doc.text(`Total Payment (Cash) Rs: ${total}`, { bold: true });
        doc.moveDown(1);

        // ---------- Notes ----------
        doc
            .fontSize(9)
            .text('Overwriting will not be accepted.')
            .text('Please upload image of challan after bank deposit.')
            .text('This fee is Non-Refundable / Non-Transferable in any case.')
            .moveDown(1);

        // ---------- Bank Info ----------
        doc
            .fontSize(10)
            .text('Habib Bank Limited, ABC University Branch')
            .text('A/C No: 2305-70000511-01')
            .text('Bank Stamp: _____________________')
            .moveDown(1);

        // ---------- Footer ----------
        doc
            .fontSize(8)
            .text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'right' })
            .text('Signature: ______________________', { align: 'left' });
    });

    doc.end();
}

module.exports = generateChallanPDF;
