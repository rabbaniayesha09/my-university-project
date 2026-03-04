const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const { createUser, listUsers } = require('../controllers/usercontroller');

// Admin-only: create a user (teacher/student/admin)
router.post('/', authMiddleware, requireRole('admin'), createUser);

// Admin-only: list users
router.get('/', authMiddleware, requireRole('admin'), listUsers);

module.exports = router;
