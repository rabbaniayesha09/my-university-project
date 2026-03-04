// src/routes/reportRoutes.js
const express = require('express');
const path = require("path");

const router = express.Router();
const reportController = require('../controllers/reportController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

router.use(authMiddleware);
router.get('/', requireRole('admin'), reportController.listReports);
router.get('/download/:name', requireRole('admin'), reportController.downloadReport);




module.exports = router;
