// src/routes/feeStructureRoutes.js
const express = require('express');
const router = express.Router();
const {
    createFeeStructure,
    updateFeeStructure,
    getAllFeeStructures
} = require('../controllers/feeStructureController');

// ✅ Admin creates a new fee structure
router.post('/fee-structure', createFeeStructure);

// ✅ Admin updates an existing structure
router.put('/fee-structure/:id', updateFeeStructure);

// ✅ View all structures
router.get('/fee-structures', getAllFeeStructures);

module.exports = router;
