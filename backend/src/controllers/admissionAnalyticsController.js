const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getAdmissionFunnel = async (req, res) => {
    try {
        // 1️⃣ Enquiries (students created)
        const enquiries = await prisma.user.count({
            where: { role: 'student' }
        });

        // 2️⃣ Registered (student profile exists)
        const registered = await prisma.studentProfile.count();

        // 3️⃣ Admitted (fee challan generated)
        const admitted = await prisma.feeChallan.count();

        // 4️⃣ Paid admissions
        const paid = await prisma.feeChallan.count({
            where: { status: 'PAID' }
        });

        res.json({
            funnel: [
                { stage: 'Enquiries', count: enquiries },
                { stage: 'Registered', count: registered },
                { stage: 'Admitted', count: admitted },
                { stage: 'Paid', count: paid }
            ],
            conversionRate: enquiries
                ? ((paid / enquiries) * 100).toFixed(2) + '%'
                : '0%'
        });

    } catch (error) {
        console.error('Admission Funnel Error:', error);
        res.status(500).json({ error: error.message });
    }
};
