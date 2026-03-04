// src/controllers/admissionAdminController.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAllApplications = async (req, res) => {
    const applications = await prisma.admissionApplication.findMany({
        orderBy: { appliedAt: "desc" }
    });

    res.json(applications);

};