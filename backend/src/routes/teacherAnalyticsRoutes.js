const express = require('express');
const router = express.Router();
const controller = require('../controllers/teacherAnalyticsController');
const teacherPerformanceController = require('../controllers/teacherPerformanceController');
const teacherROIController = require('../controllers/teacherROIController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

router.use(authMiddleware);
router.get('/cost-summary', requireRole('admin'), controller.getTeacherCostSummary);
// Teacher Performance Analytics
router.get(
    '/performance',
    requireRole('admin'),
    teacherPerformanceController.getTeacherPerformance
);

router.get(
    '/roi',
    requireRole('admin'),
    teacherROIController.getTeacherROI
);
module.exports = router;
