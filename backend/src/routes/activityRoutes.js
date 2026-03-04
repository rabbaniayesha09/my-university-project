// src/routes/activityRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const activityController = require('../controllers/activityController');

// GET /api/activity  (admin only)
router.get('/', activityController.getLogs);

module.exports = router;
