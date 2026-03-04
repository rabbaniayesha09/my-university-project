const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const { getStudentDashboard } = require('../controllers/studentDashboardController');

router.get('/', authMiddleware, requireRole('student'), getStudentDashboard);

module.exports = router;
