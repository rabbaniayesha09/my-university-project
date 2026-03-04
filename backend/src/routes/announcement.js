const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const {
    createAnnouncement,
    getAllAnnouncements,
    updateAnnouncement,
    deleteAnnouncement
} = require('../controllers/announcementController');

// Create
router.post('/', authMiddleware, requireRole('admin'), createAnnouncement);

// Get all
router.get('/', authMiddleware, getAllAnnouncements);

// Update
router.post('/:id', authMiddleware, requireRole('admin'), updateAnnouncement);

// Delete
router.delete('/:id', authMiddleware, requireRole('admin'), deleteAnnouncement);

module.exports = router;
