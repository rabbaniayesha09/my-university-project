// src/routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();

const dashboard = require('../controllers/dashboardController');
const adminKPIController = require('../controllers/adminKPIController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

router.use(authMiddleware);

// Admin dashboard
router.get('/admin', requireRole('admin'), dashboard.getAdminDashboard);

// Teacher dashboard (uses req.user to find teacher)
router.get('/teacher', requireRole('teacher'), dashboard.getTeacherDashboard);

// Student dashboard (uses req.user to find student)
router.get('/student', requireRole('student'), dashboard.getStudentDashboard);
// Universal dashboard
router.get('/', authMiddleware, dashboard.getDashboard);
// protected for admin/finance
router.get('/finance/summary', requireRole('admin'), dashboard.getProfitLossSummary);

router.get('/finance/graph', requireRole('admin'), dashboard.getFinanceGraph);
router.get(
    '/finance/details',
    requireRole('admin'),
    dashboard.getProfitLossDetails
);
router.get(
    '/admin/kpis',
    requireRole('admin'),
    adminKPIController.getAdminKPIs
);
router.get('/finance/revenue-breakdown', requireRole('admin'), dashboard.getRevenueBreakdown);
router.get('/finance/expense-breakdown', requireRole('admin'), dashboard.getExpenseBreakdown);

module.exports = router;
