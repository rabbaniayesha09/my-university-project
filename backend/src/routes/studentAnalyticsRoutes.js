const express = require('express');
const router = express.Router();
const controller = require('../controllers/studentRiskController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

router.use(authMiddleware);
router.get('/risk', requireRole('admin'), controller.getStudentRiskList);

module.exports = router;
