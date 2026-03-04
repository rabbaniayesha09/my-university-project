const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// CREATE application
exports.createApplication = async (req, res) => {
    try {
        const {
            studentName,
            fatherName,
            phone,
            email,
            gender,
            dateOfBirth,
            applyingForClass,
            lastSchoolName,
            lastClassPassed,
            board,
            area,
            city
        } = req.body;

        const application = await prisma.admissionApplication.create({
            data: {
                studentName,
                fatherName,
                phone,
                email,
                gender,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                applyingForClass,
                lastSchoolName,
                lastClassPassed,
                board,
                area,
                city
            }
        });

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            data: application
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// LIST all applications (admin)
exports.getAllApplications = async (req, res) => {
    try {
        const applications = await prisma.admissionApplication.findMany({
            orderBy: { appliedAt: 'desc' }
        });

        res.json({ success: true, data: applications });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
