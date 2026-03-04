const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = require('../prismaclient');

/**
 * GET /api/admin/dashboard
 * Returns a quick summary of total users, teachers, and students.
 */
router.get('/dashboard', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const totalUsers = await prisma.user.count();
        const totalTeachers = await prisma.teacher.count();
        const totalStudents = await prisma.student.count();

        res.json({
            message: 'Admin dashboard summary',
            stats: { totalUsers, totalTeachers, totalStudents },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/admin/users
 * Returns all registered users.
 */
router.get('/users', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            include: { Student: true, Teacher: true },
        });
        res.json({ users });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * DELETE /api/admin/user/:id
 * Deletes a user by ID (cascading delete will handle related data if defined in schema)
 */
router.delete('/user/:id', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        await prisma.user.delete({ where: { id: userId } });
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
/**
 * POST /api/admin/create-user
 * Admin can create a teacher or student directly.
 */
router.post('/create-user', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role)
            return res.status(400).json({ error: 'All fields required' });

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing)
            return res.status(400).json({ error: 'Email already exists' });

        const hashed = await require('bcryptjs').hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, password: hashed, role },
        });

        if (role === 'student') {
            await prisma.student.create({
                data: { userId: user.id, enrollmentNo: `ENR${user.id}`, semester: 1 },
            });
        } else if (role === 'teacher') {
            await prisma.teacher.create({
                data: { userId: user.id, employeeNo: `EMP${user.id}` },
            });
        }

        res.json({ message: 'User created successfully', user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
