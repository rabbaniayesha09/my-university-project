const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/feeRecoveryController');
const summary = require('../controllers/feeRecoverySummaryController');
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');
const prisma = require('../prismaclient');

router.use(authMiddleware);

router.get('/pending', requireRole(['admin', 'finance']), ctrl.getPending);
router.post('/send-reminder', requireRole(['admin', 'finance']), ctrl.sendReminder);
router.get('/summary', requireRole('admin'), summary.getRecoverySummary);
router.get('/reminder/logs', requireRole('admin'), async (req, res) => {
    try {
        const logs = await prisma.feeReminderLog.findMany({
            include: {
                student: { include: { user: true } },
                challan: true,
                admin: true
            },
            orderBy: { sentAt: 'desc' }
        });

        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


module.exports = router;
