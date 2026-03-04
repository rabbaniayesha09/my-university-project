// testEmail.js
const nodemailer = require("nodemailer");
require("dotenv").config();

async function testEmail() {
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const info = await transporter.sendMail({
            from: process.env.FROM_EMAIL, // from .env
            to: "yourpersonalemail@gmail.com", // <---- change to your own email for test
            subject: "✅ Test Email from LMS Payroll System",
            text: "Hello! This is a test email confirming that your Brevo SMTP setup works perfectly.",
            html: "<h3>Hello!</h3><p>This is a <b>test email</b> confirming your Brevo SMTP setup works perfectly ✅.</p>",
        });

        console.log("✅ Test email sent successfully!");
        console.log("Message ID:", info.messageId);
    } catch (error) {
        console.error("❌ Error sending test email:", error);
    }
}

testEmail();
