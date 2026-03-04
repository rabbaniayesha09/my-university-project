const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const subjectAnalyticsController = require('../controllers/subjectAnalyticsController');

router.use(authMiddleware);
router.get('/trends', requireRole('admin'), subjectAnalyticsController.getSubjectTrends);

module.exports = router;
