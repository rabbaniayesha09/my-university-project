// src/routes/timetableRoutes.js
const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

// All routes require auth
router.use(authMiddleware);

// Admin routes
router.post('/', requireRole('admin'), timetableController.createTimetable);
router.get('/', requireRole('admin'), timetableController.getAllTimetables);
router.put('/:id', requireRole('admin'), timetableController.updateTimetable);
router.delete('/:id', requireRole('admin'), timetableController.deleteTimetable);
// Public/Admin views (admin required for broader data; teachers can view own)
router.get('/calendar', requireRole(['admin', 'teacher']), timetableController.getCalendar); // ?teacherId=&from=&to=
router.get('/teacher-grid', requireRole(['admin', 'teacher']), timetableController.getTeacherGrid); // ?teacherId=&semester=&batch=


// Public-ish routes (teacher/student)
router.get('/teacher/:id', requireRole(['teacher', 'admin']), timetableController.getTimetableByTeacher);
router.get('/student/:id', requireRole(['student', 'admin']), timetableController.getTimetableByStudent);

module.exports = router;
