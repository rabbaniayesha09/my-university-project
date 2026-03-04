// src/utils/mailer.js
const nodemailer = require("nodemailer");

let transporter;
let testAccount;

// Create a transporter for Ethereal (for testing)
async function createTransporter() {
    if (!testAccount) {
        testAccount = await nodemailer.createTestAccount();
        console.log("✅ Ethereal test account created:");
        console.log("User:", testAccount.user);
        console.log("Pass:", testAccount.pass);
    }

    transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });

    return transporter;
}

// Send Payroll Email
async function sendPayrollEmail({ to, staffName, payroll, pdfPath }) {
    if (!transporter) await createTransporter();

    const info = await transporter.sendMail({
        from: `"University Payroll" <no-reply@university.com>`,
        to,
        subject: `Payroll Confirmation for ${staffName}`,
        text: `Dear ${staffName},

Your salary for ${payroll.month}/${payroll.year} has been processed.
Total Paid: ${payroll.totalSalary}

Please find the attached payroll receipt.`,

        attachments: [
            {
                filename: `Payroll_${payroll.id}.pdf`,
                path: pdfPath,
            },
        ],
    });

    console.log("✅ Test email sent:", info.messageId);
    console.log("🔗 Preview URL:", nodemailer.getTestMessageUrl(info));
    return { previewUrl: nodemailer.getTestMessageUrl(info) };
}

module.exports = { sendPayrollEmail };
