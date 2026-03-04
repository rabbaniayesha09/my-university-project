const express = require("express");
const router = express.Router();

const { createApplication } = require("../controllers/admissionController");
const admissionAdminController = require("../controllers/admissionAdminController");
const {
    updateAdmissionStatus
} = require("../controllers/admissionStatusController");
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

// Public – Apply Now
router.post("/apply", createApplication);

// Admin – List all applications (requires authentication)
router.get("/applications", authMiddleware, requireRole('admin'), admissionAdminController.getAllApplications);

// Admin – Update admission status (requires authentication)
router.patch(
    "/:id/status",
    authMiddleware,
    requireRole('admin'),
    updateAdmissionStatus
);

module.exports = router;
