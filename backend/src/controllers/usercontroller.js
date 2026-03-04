const prisma = require('../prismaclient');
const bcrypt = require('bcryptjs');
const { createActivity } = require('./activityController');


// Admin-only: create Teacher or Student with profile
async function createUser(req, res) {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role)
            return res.status(400).json({ error: 'Missing fields' });

        const exist = await prisma.user.findUnique({ where: { email } });
        if (exist) return res.status(400).json({ error: 'Email already exists' });

        const hashed = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, password: hashed, role }
        });

        if (role === 'student') {
            await prisma.studentProfile.create({
                data: {
                    userId: user.id,
                    enrollmentNo: `ENR${user.id}`,
                    semester: 1
                }
            });
        } else if (role === 'teacher') {
            await prisma.teacherProfile.create({
                data: {
                    userId: user.id,
                    employeeNo: `EMP${user.id}`
                }
            });
        }

        res.json({ message: 'User created successfully', userId: user.id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
}

async function listUsers(req, res) {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, email: true, name: true, role: true, createdAt: true }
        });
        // ===== ACTIVITY LOGGING =====
        await createActivity({
            userId: req.user.userId || req.user.id,      // admin creating the user
            action: 'CREATE_USER',
            entity: 'User',
            entityId: user.id,
            details: `Created user "${user.name}" with role ${user.role}`,
            ip: req.ip
        });

        res.json({ users });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

module.exports = { createUser, listUsers };
