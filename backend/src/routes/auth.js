const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prismaclient');

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!email || !password || !role)
            return res.status(400).json({ error: 'email, password and role required' });

        // Check existing user
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ error: 'Email already exists' });

        // Hash password
        const hashed = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: { name, email, password: hashed, role },
        });

        // Create linked profile
        if (role === 'student') {
            await prisma.studentProfile.create({
                data: {
                    userId: user.id,
                    enrollmentNo: `ENR${user.id.toString().padStart(3, '0')}`,
                    program: 'BSCS', // optional
                    semester: 1,
                },
            });
        } else if (role === 'teacher') {
            await prisma.teacherProfile.create({
                data: {
                    userId: user.id,
                    employeeNo: `EMP${user.id.toString().padStart(3, '0')}`,
                    department: 'Computer Science', // optional
                },
            });
        }

        res.json({ message: 'User registered successfully', userId: user.id });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        const payload = { userId: user.id, role: user.role, name: user.name };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

        res.json({
            token,
            user: { id: user.id, email: user.email, role: user.role, name: user.name },
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
