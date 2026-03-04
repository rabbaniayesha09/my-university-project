// src/controllers/feeStructureController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ✅ 1. Admin creates a new fee structure
exports.createFeeStructure = async (req, res) => {
    try {
        const { department, tuitionFee, libraryFee, labFee, miscFee } = req.body;

        const structure = await prisma.feeStructure.create({
            data: { department, tuitionFee, libraryFee, labFee, miscFee },
        });

        res.status(201).json({
            message: 'Fee structure created successfully',
            structure,
        });
    } catch (error) {
        console.error('Error creating fee structure:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ✅ 2. Admin updates an existing structure (for changes later)
exports.updateFeeStructure = async (req, res) => {
    try {
        const { id } = req.params;
        const { tuitionFee, libraryFee, labFee, miscFee } = req.body;

        const structure = await prisma.feeStructure.update({
            where: { id: parseInt(id) },
            data: { tuitionFee, libraryFee, labFee, miscFee },
        });

        res.json({
            message: 'Fee structure updated successfully',
            structure,
        });
    } catch (error) {
        console.error('Error updating fee structure:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ✅ 3. View all structures (for admin list or checking)
exports.getAllFeeStructures = async (req, res) => {
    try {
        const structures = await prisma.feeStructure.findMany();
        res.json(structures);
    } catch (error) {
        console.error('Error fetching fee structures:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
