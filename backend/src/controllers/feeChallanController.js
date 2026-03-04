// src/controllers/feeChallanController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const PDFDocument = require('pdfkit');
const fs = require('fs');
const { sendNotification } = require('../services/notificationService');

const generateChallanPDF = require('../../utils/generateChallanPDF');
const path = require('path');

// ---------- Admin creates challan ----------
exports.createChallan = async (req, res) => {
    try {
        let { studentId, amount, dueDate, description, createdById } = req.body;
        amount = parseFloat(amount);

        // ✅ Convert IDs to integers
        studentId = parseInt(studentId);
        createdById = parseInt(createdById);
        const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
        // ✅ Check if student exists
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        const feeStructure = await prisma.feeStructure.findFirst({
            where: { department: student.program }, // match student's program
        });

        const totalAmount = feeStructure
            ? feeStructure.tuitionFee + feeStructure.libraryFee + feeStructure.labFee + feeStructure.miscFee
            : amount;
        // ✅ Safety check
        if (!totalAmount) {
            return res.status(400).json({ error: 'Fee amount could not be determined' });
        }

        const challan = await prisma.feeChallan.create({
            data: {
                studentId,
                amount,
                dueDate: new Date(dueDate),
                description,
                status: 'UNPAID',
                createdById,
                feeStructureId: feeStructure?.id || null,
                amount: totalAmount,
            },
        });

        res.status(201).json({ message: 'Fee challan created successfully', challan });
    } catch (error) {
        console.error('Error creating challan:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ---------- Student views challans ----------
exports.getStudentChallans = async (req, res) => {
    try {
        const { studentId } = req.params;

        const challans = await prisma.feeChallan.findMany({
            where: { studentId: parseInt(studentId) }, // ✅ ensure integer
            include: { payments: true },
        });

        res.json(challans);
    } catch (error) {
        console.error('Error fetching challans:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ---------- Admin marks challan as paid ----------
exports.markAsPaid = async (req, res) => {
    try {
        const { challanId } = req.params;
        const { amountPaid, method } = req.body; // ✅ use "method" not "paymentMethod"
        const id = parseInt(challanId);

        // ✅ Step 1: Check if challan actually exists
        const challan = await prisma.feeChallan.findUnique({ where: { id } });
        if (!challan) {
            return res.status(404).json({ error: 'Fee challan not found' });
        }

        // ✅ Step 2: Create a payment record
        const payment = await prisma.payment.create({
            data: {
                feeChallanId: id,
                amountPaid: parseFloat(amountPaid),
                paymentDate: new Date(),
                method, // ✅ matches Prisma model field
            },
        });

        // ✅ Step 3: Mark challan as paid
        await prisma.feeChallan.update({
            where: { id },
            data: { status: 'PAID' },
        });

        // ✅ Step 4: Respond
        res.json({
            message: 'Payment recorded successfully',
            payment,
        });
    } catch (error) {
        console.error('Error marking challan as paid:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ---------- 📄 Generate challan PDF with real fees ----------
exports.generateChallanPDF = async (req, res) => {
    try {
        const { challanId } = req.params;

        const challan = await prisma.feeChallan.findUnique({
            where: { id: parseInt(challanId) },
            include: { student: true, feeStructure: true },
        });

        if (!challan) {
            return res.status(404).json({ error: 'Challan not found' });
        }

        // ✅ Pull the actual fee structure (from challan or from student program)
        let feeStructure = challan.feeStructure;
        if (!feeStructure && challan.student?.program) {
            feeStructure = await prisma.feeStructure.findFirst({
                where: { department: challan.student.program },
            });
        }



        // ✅ Calculate total safely
        const tuitionFee = feeStructure?.tuitionFee || 0;
        const libraryFee = feeStructure?.libraryFee || 0;
        const labFee = feeStructure?.labFee || 0;
        const miscFee = feeStructure?.miscFee || 0;
        const totalAmount = tuitionFee + libraryFee + labFee + miscFee;

        // ✅ Now generate the PDF
        const PDFDocument = require('pdfkit');
        const fs = require('fs');
        const path = require('path');

        const doc = new PDFDocument({ size: 'A4', margin: 40 });
        const pdfPath = path.join(__dirname, '../../uploads', `Challan-${challan.id}.pdf`);
        const stream = fs.createWriteStream(pdfPath);
        doc.pipe(stream);

        const copyTypes = ['Student Copy', 'University Copy', 'Bank Copy', 'Accounts Copy'];

        const logoPath = path.join(__dirname, '../../assets/university_logo.png');
        const bankLogoPath = path.join(__dirname, '../../assets/bank_logo.png');

        const bankDetails = {
            name: 'ABC Bank',
            accountNo: '1234567890',
            branch: 'University Branch',
            ifsc: 'ABCD0123456',
        };

        const rows = [
            ['Tuition Fee', tuitionFee],
            ['Library Fee', libraryFee],
            ['Lab Fee', labFee],
            ['Miscellaneous', miscFee],
        ];

        const startY = 220;

        copyTypes.forEach((copyName, index) => {
            if (index > 0) doc.addPage();

            if (fs.existsSync(logoPath)) doc.image(logoPath, 40, 40, { width: 70 });
            if (fs.existsSync(bankLogoPath)) doc.image(bankLogoPath, 480, 40, { width: 70 });

            doc.fontSize(18).font('Helvetica-Bold').text('UNIVERSITY NAME', 120, 45, { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(10).font('Helvetica').text('Address: University Road, City - 00000 | Phone: (000) 1234567', { align: 'center' });
            doc.moveDown(1);
            doc.fontSize(14).font('Helvetica-Bold').text('STUDENT FEE CHALLAN', { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(12).text(copyName, { align: 'center' });

            doc.rect(40, 120, 515, 80).stroke();
            doc.fontSize(10).font('Helvetica-Bold').text('Student Information', 50, 125);
            doc.fontSize(10).font('Helvetica')
                .text(`Student Name: ${challan.student?.name || 'N/A'}`, 50, 145)
                .text(`Student ID: ${challan.studentId}`, 300, 145)
                .text(`Program: ${challan.student?.program || 'N/A'}`, 50, 160)
                .text(`Due Date: ${new Date(challan.dueDate).toLocaleDateString()}`, 300, 160);

            let y = startY;
            rows.forEach(([label, value]) => {
                doc.font('Helvetica').fontSize(10)
                    .text(label, 60, y)
                    .text(`Rs. ${value.toLocaleString()}`, 420, y, { align: 'right' });
                y += 25;
            });

            doc.moveTo(40, y).lineTo(555, y).stroke();
            y += 10;
            doc.font('Helvetica-Bold').fontSize(11)
                .text('Total Amount', 60, y)
                .text(`Rs. ${totalAmount.toLocaleString()}`, 420, y, { align: 'right' });

            doc.font('Helvetica-Bold').fontSize(10).text('Bank Details:', 50, y + 40);
            doc.font('Helvetica').fontSize(10)
                .text(`Bank: ${bankDetails.name}`, 50, y + 60)
                .text(`Account No: ${bankDetails.accountNo}`, 50, y + 75)
                .text(`Branch: ${bankDetails.branch}`, 50, y + 90)
                .text(`IFSC: ${bankDetails.ifsc}`, 50, y + 105);

            doc.rect(40, y + 130, 515, 60).stroke();
            doc.font('Helvetica-Bold').fontSize(10).text('Payment Information', 50, y + 135);
            doc.font('Helvetica').fontSize(10)
                .text(`Challan No: CH-${challan.id}`, 50, y + 155)
                .text(`Issue Date: ${new Date(challan.issueDate).toLocaleDateString()}`, 200, y + 155)
                .text(`Status: ${challan.status}`, 400, y + 155);

            doc.moveDown(3);
            doc.fontSize(8)
                .text('Note: Please pay this challan at any designated bank branch before the due date.', { align: 'center' })
                .moveDown(0.3)
                .text('For online payment, use reference no. on your student portal.', { align: 'center' });

            doc.moveDown(1);
            doc.fontSize(10).text('Student Signature: ____________________', 60, 720);
            doc.text('Bank Officer Signature: ____________________', 340, 720);
        });

        doc.end();

        stream.on('finish', () => {
            const pdfUrl = `/uploads/Challan-${challan.id}.pdf`;
            res.json({ message: 'Challan generated successfully', pdfUrl });
        });

    } catch (error) {
        console.error('Error generating challan PDF:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ---------- Student uploads payment proof ----------
exports.uploadPaymentProof = async (req, res) => {
    try {
        const { challanId } = req.params;
        const { paymentProof } = req.body; // e.g., image URL or file path

        const challan = await prisma.feeChallan.update({
            where: { id: parseInt(challanId) },
            data: { paymentProof, status: 'PENDING_VERIFICATION' },
        });

        res.json({ message: 'Payment proof uploaded successfully', challan });
    } catch (error) {
        console.error('Error uploading payment proof:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ---------- Admin verifies or rejects payment proof ----------
exports.verifyPaymentProof = async (req, res) => {
    try {
        const { challanId } = req.params;
        const { status, paymentMethod, receiptNumber, reason, verifiedById } = req.body;

        if (!['PAID', 'REJECTED'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Must be PAID or REJECTED.' });
        }

        const challan = await prisma.feeChallan.findUnique({
            where: { id: parseInt(challanId) },
        });

        if (!challan) {
            return res.status(404).json({ error: 'Challan not found' });
        }
        const bankDetails = {
            name: 'XYZ Bank',
            accountNo: '1234567890',
            branch: 'University Branch',
            ifsc: 'XYZB0001234'
        };



        let updatedChallan;

        if (status === 'PAID') {
            updatedChallan = await prisma.feeChallan.update({
                where: { id: challan.id },
                data: {
                    status: 'PAID',
                    paymentDate: new Date(),
                    paymentMethod,
                    receiptNumber,
                    verifiedById: parseInt(verifiedById),
                },
            });
        } else {
            updatedChallan = await prisma.feeChallan.update({
                where: { id: challan.id },
                data: {
                    status: 'REJECTED',
                    description: challan.description + ` | Rejection reason: ${reason || 'Not specified'}`,
                    verifiedById: parseInt(verifiedById),
                },
            });
        }
        // ✅ Step 3 — Auto-trigger notification for student
        try {
            const student = await prisma.studentProfile.findUnique({
                where: { id: challan.studentId },
                select: { userId: true, name: true },
            });

            if (student && student.userId) {
                let notificationMessage = "";

                if (status === "PAID") {
                    notificationMessage = "Your fee challan has been verified and marked as PAID.";
                } else if (status === "REJECTED") {
                    notificationMessage = `Your fee challan was rejected. Reason: ${reason || "Not specified"}`;
                }

                await prisma.notification.create({
                    data: {
                        userId: student.userId,
                        title: "Fee Challan Update",
                        message: notificationMessage,
                        type: "FeeChallan",
                        createdAt: new Date(),
                    },
                });
            }
        } catch (notifyErr) {
            console.error("Failed to send notification:", notifyErr);
        }


        res.json({
            message: status === 'PAID' ? 'Challan verified successfully' : 'Challan rejected successfully',
            challan: updatedChallan,
        });
    } catch (error) {
        console.error('Error verifying payment proof:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
