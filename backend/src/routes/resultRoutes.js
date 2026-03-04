// src/routes/resultRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/resultController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');


// teacher or admin posts result
router.post('/', authMiddleware, requireRole(['teacher', 'admin']), ctrl.createResult);

// get results (list) - authMiddleware handles role inside controller as well
router.get('/', authMiddleware, ctrl.getAllResults);

// get my results (student)
router.get('/my', authMiddleware, requireRole('student'), ctrl.myResults);

// get single result (by id)
router.get('/:id', authMiddleware, ctrl.getResultById);

// update result (teacher/admin)
router.put('/:id', authMiddleware, requireRole(['teacher', 'admin']), ctrl.updateResult);

// delete result (admin only)
router.delete('/:id', authMiddleware, requireRole('admin'), ctrl.deleteResult);
// Teacher: get results by course
router.get('/course/:courseId', authMiddleware, ctrl.getResultsByCourse);
// PDF & summaries (result enhancements)
router.get('/pdf/:studentId', authMiddleware, ctrl.generateResultPDF);
router.get('/summary/:studentId', authMiddleware, ctrl.getStudentResultSummary);
router.get('/course-summary/:courseId', authMiddleware, ctrl.getCourseResultSummary);



module.exports = router;
