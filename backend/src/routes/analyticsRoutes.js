// src/routes/analyticsRoutes.js
const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const admissionAnalyticsController = require('../controllers/admissionAnalyticsController');
const areaAnalyticsController = require('../controllers/areaAnalyticsController');
const areaPerformanceController = require('../controllers/areaPerformanceController');
const areaTrendController = require('../controllers/areaTrendController');
const analytics = require('../controllers/analyticsController');
const {
    getTeacherSubjectEffectiveness
} = require("../controllers/teacherSubjectAnalyticsController");
const {
    getExecutiveDashboard
} = require("../controllers/executiveDashboardController");
const areaFeeRiskController = require('../controllers/areaFeeRiskController');
const areaRiskController = require('../controllers/areaRiskController');
const { exportAreaPerformanceExcel } = require(
    "../controllers/areaExportExcelController"
);

const areaStudentTrendController = require('../controllers/areaStudentTrendController');
const executiveAreaDashboardController = require('../controllers/executiveAreaDashboardController');
const areaTrendExportController = require('../controllers/areaTrendExportController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

// protect all analytics endpoints
router.use(authMiddleware);

// summary (admin + finance)
router.get('/payments/summary', requireRole(['admin']), analytics.getPaymentsSummary);

// monthly revenue time-series (admin)
router.get('/payments/monthly', requireRole(['admin']), analytics.getMonthlyRevenue);

// top debtors (admin)
router.get('/payments/top-debtors', requireRole(['admin']), analytics.getTopDebtors);

// aging report (admin)
router.get('/payments/aging', requireRole(['admin']), analytics.getAgingReport);
router.get(
    "/teacher-subject-effectiveness",
    getTeacherSubjectEffectiveness
);
router.get(
    "/executive-dashboard",
    getExecutiveDashboard
);

router.get('/monthly/overview', analyticsController.getMonthlyOverview);
router.get('/admissions/funnel', admissionAnalyticsController.getAdmissionFunnel);
router.get('/demographics/areas', areaAnalyticsController.getAreaAnalytics);
router.get('/areas/trend', areaTrendController.getAreaTrends);
router.get('/areas/performance', areaPerformanceController.getAreaPerformance);
router.get(
    '/areas/fee-risk',
    areaFeeRiskController.getAreaFeeRisk
);
router.get(
    '/areas/risk',
    areaRiskController.getAreaRisk
);
router.get(
    '/areas/student-trend',
    areaStudentTrendController.getAreaStudentTrends
);
router.get(
    '/areas/executive-dashboard',
    executiveAreaDashboardController.getExecutiveAreaDashboard
);
router.get(
    '/areas/trend/export',
    areaTrendExportController.exportAreaTrendsCSV
);
router.get(
    "/areas/performance/export",
    exportAreaPerformanceExcel
);

module.exports = router;
