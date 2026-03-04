const express = require('express');
const router = express.Router();
const { getPayrollSummary } = require('../controllers/payrollAnalyticsController');
const { authMiddleware, requireRole } = require("../middlewares/authmiddleware");

router.use(authMiddleware);
// GET /api/payroll/analytics/summary?month=11&year=2025
router.get('/summary', requireRole("admin"), getPayrollSummary);

module.exports = router;
