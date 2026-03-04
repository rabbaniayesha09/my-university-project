/// src/routes/feeChallanRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

const {
    createChallan,
    getStudentChallans,
    markAsPaid,
    generateChallanPDF,
    uploadPaymentProof,
    verifyPaymentProof,
    runOverdueNow

} = require('../controllers/feeChallanController');
const {
    createFeeStructure,
    updateFeeStructure,
    getAllFeeStructures
} = require('../controllers/feeStructureController');

// Apply authentication middleware to all routes
router.use(authMiddleware);

// ✅ Routes
router.post('/create', requireRole('admin'), createChallan);
router.get('/student/:studentId', requireRole(['admin', 'student']), getStudentChallans);
router.put('/:challanId/pay', requireRole(['admin', 'student']), markAsPaid);

// ✅ Generate challan PDF
router.get('/:challanId/pdf', requireRole(['admin', 'student']), generateChallanPDF);

// ✅ Upload payment proof (student)
router.put('/:challanId/upload-proof', requireRole('student'), uploadPaymentProof);

// ✅ Admin verifies payment proof
router.put('/:challanId/verify', requireRole('admin'), verifyPaymentProof);

// ✅ Fee Structure routes (admin only)
router.post('/structure/create', requireRole('admin'), createFeeStructure);
router.put('/structure/:id', requireRole('admin'), updateFeeStructure);
router.get('/structure/all', requireRole(['admin', 'student']), getAllFeeStructures);


module.exports = router;
