const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// List all expenses
async function getAllExpenses(req, res) {
    try {
        const expenses = await prisma.expense.findMany({
            include: { createdBy: true },
            orderBy: { date: 'desc' }
        });
        res.json(expenses);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// Get single expense
async function getExpense(req, res) {
    try {
        const { id } = req.params;
        const expense = await prisma.expense.findUnique({
            where: { id: parseInt(id) },
            include: { createdBy: true }
        });
        if (!expense) return res.status(404).json({ error: 'Expense not found' });
        res.json(expense);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// Create expense
async function createExpense(req, res) {
    try {
        const { category, amount, description, date, createdById } = req.body;
        const expense = await prisma.expense.create({
            data: { category, amount, description, date, createdById }
        });
        res.status(201).json(expense);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// Update expense
async function updateExpense(req, res) {
    try {
        const { id } = req.params;
        const { category, amount, description, date } = req.body;
        const expense = await prisma.expense.update({
            where: { id: parseInt(id) },
            data: { category, amount, description, date }
        });
        res.json(expense);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// Delete expense
async function deleteExpense(req, res) {
    try {
        const { id } = req.params;
        await prisma.expense.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Expense deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

module.exports = {
    getAllExpenses,
    getExpense,
    createExpense,
    updateExpense,
    deleteExpense
};
