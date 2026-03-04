const express = require("express");
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/authmiddleware');

const payrollController = require("../controllers/payrollController");

router.use(authMiddleware);
// CRUD
router.get("/export", payrollController.exportPayroll);

router.post("/", requireRole("admin"), payrollController.createPayroll);
router.get("/", requireRole("admin"), payrollController.getAllPayrolls);
router.get("/summary", requireRole("admin"), payrollController.getPayrollSummary);
router.get("/analytics", requireRole("admin"), payrollController.getPayrollAnalytics);
router.get("/filter", requireRole("admin"), payrollController.filterPayroll);
router.get("/:id", requireRole("admin"), payrollController.getPayrollById);
router.put("/:id", requireRole("admin"), payrollController.updatePayroll);
router.patch("/:id/pay", requireRole("admin"), payrollController.markAsPaid);
router.delete("/:id", requireRole("admin"), payrollController.deletePayroll);
router.patch("/bulk-pay", requireRole("admin"), payrollController.markAllAsPaid);
router.get("/report/monthly", requireRole("admin"), payrollController.generateMonthlyPayrollReport);
router.get('/analytics/monthly', requireRole("admin"), payrollController.getMonthlyPayrollCost);

router.get('/analytics/monthly', requireRole("admin"), payrollController.getMonthlyPayrollCost);






module.exports = router;
