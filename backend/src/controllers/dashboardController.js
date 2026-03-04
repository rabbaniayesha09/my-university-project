// src/controllers/dashboardController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const cache = require('../utils/cache');
const ExcelJS = require('exceljs');
const { Parser } = require('json2csv');

/**
 * Helper: build monthly revenue & expense series for last N months
 * returns [{ year, month, revenue, expense }]
 */
async function buildRevenueExpenseSeries(months = 12) {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

    // payments in range
    const payments = await prisma.payment.findMany({
        where: { paymentDate: { gte: startDate } },
        select: { amountPaid: true, paymentDate: true },
    });

    // expenses in range
    const expenses = await prisma.expense.findMany({
        where: { date: { gte: startDate } },
        select: { amount: true, date: true },
    });

    const map = new Map(); // key "YYYY-M" -> { revenue, expense }
    function keyForDate(d) {
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        return `${y}-${m}`;
    }

    for (const p of payments) {
        const k = keyForDate(new Date(p.paymentDate));
        const v = map.get(k) || { revenue: 0, expense: 0 };
        v.revenue += Number(p.amountPaid || 0);
        map.set(k, v);
    }
    for (const e of expenses) {
        const k = keyForDate(new Date(e.date));
        const v = map.get(k) || { revenue: 0, expense: 0 };
        v.expense += Number(e.amount || 0);
        map.set(k, v);
    }

    const series = [];
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const k = `${y}-${m}`;
        const val = map.get(k) || { revenue: 0, expense: 0 };
        series.push({ year: y, month: m, revenue: val.revenue, expense: val.expense });
    }
    return series;
}

/**
 * GET /api/dashboard/admin
 * Query params:
 *   months=12 (for revenue series)
 *   export=csv|excel (optional - for downloads)
 */
exports.getAdminDashboard = async (req, res) => {
    try {
        const months = parseInt(req.query.months || '12', 10);
        const exportType = req.query.export; // 'csv' or 'excel'
        const cacheKey = `dashboard_admin_v1_${months}_${exportType || 'json'}`;

        // Serve cached unless export requested (exports should be fresh)
        if (!exportType) {
            const cached = cache.get(cacheKey);
            if (cached) {
                console.log('✅ Admin dashboard served from cache');
                return res.json(cached);
            }
        }

        // Basic counts
        const studentsEnrolled = await prisma.studentProfile.count();
        const totalChallans = await prisma.feeChallan.count();
        const paidChallans = await prisma.feeChallan.count({ where: { status: 'PAID' } });
        const unpaidChallans = totalChallans - paidChallans;

        const revAgg = await prisma.payment.aggregate({ _sum: { amountPaid: true } });
        const totalRevenue = Number(revAgg._sum.amountPaid || 0);

        const expAgg = await prisma.expense.aggregate({ _sum: { amount: true } });
        const totalExpense = Number(expAgg._sum.amount || 0);
        // ===== add payroll sum and netProfit (insert after totalExpense calculation) =====
        const payrollAgg = await prisma.payroll.aggregate({ _sum: { totalSalary: true } });
        const totalPayroll = Number(payrollAgg._sum.totalSalary || 0);

        // Net profit = revenue - expense - payroll
        const netProfit = Number((totalRevenue - totalExpense - totalPayroll).toFixed(2));


        // teacher attendance percentage (last 30 days basic approach)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const presentCount = await prisma.teacherAttendance.count({ where: { status: 'PRESENT', createdAt: { gte: thirtyDaysAgo } } });
        const totalTeacherAttendanceRecords = await prisma.teacherAttendance.count({ where: { createdAt: { gte: thirtyDaysAgo } } });
        const teacherAttendancePercent = totalTeacherAttendanceRecords === 0 ? null : (presentCount / totalTeacherAttendanceRecords) * 100;

        // top teachers by number of timetable slots (last 6 months simple)
        const topTeachersRaw = await prisma.timetable.groupBy({
            by: ['teacherId'],
            _count: { id: true },
            orderBy: { _count: { id: 'desc' } },
            take: 5,
        });
        const teacherIds = topTeachersRaw.map(t => t.teacherId);
        const teachers = teacherIds.length ? await prisma.teacherProfile.findMany({
            where: { id: { in: teacherIds } },
            select: {
                id: true,
                userId: true,
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        })
            : [];

        const topTeachers = topTeachersRaw.map(r => {
            const t = teachers.find(x => x.id === r.teacherId);
            return { teacherId: r.teacherId, name: t?.name || null, classesTaken: r._count.id || 0 };
        });

        // revenue vs expense series
        const series = await buildRevenueExpenseSeries(months);

        // recent announcements
        const recentAnnouncements = await prisma.announcement.findMany({ take: 6, orderBy: { createdAt: 'desc' } });

        const payload = {
            studentsEnrolled,
            paidChallans,
            unpaidChallans,
            totalRevenue,
            totalExpense,
            totalPayroll,         // << new
            netProfit,
            teacherAttendancePercent: teacherAttendancePercent === null ? null : Number(teacherAttendancePercent.toFixed(2)),
            topTeachers,
            revenueVsExpenseSeries: series,
            recentAnnouncements
        };

        // cache for 120s (2 min) for admin
        if (!exportType) cache.set(cacheKey, payload, 120);

        // handle exports
        if (exportType === 'csv') {
            const parser = new Parser({ fields: ['year', 'month', 'revenue', 'expense'] });
            const csv = parser.parse(series);
            res.header('Content-Type', 'text/csv');
            res.attachment(`monthly_revenue_expense_${Date.now()}.csv`);
            return res.send(csv);
        }

        if (exportType === 'excel') {
            const workbook = new ExcelJS.Workbook();
            const sheet = workbook.addWorksheet('RevenueExpense');
            sheet.columns = [
                { header: 'Year', key: 'year', width: 10 },
                { header: 'Month', key: 'month', width: 10 },
                { header: 'Revenue', key: 'revenue', width: 15 },
                { header: 'Expense', key: 'expense', width: 15 },
            ];
            sheet.addRows(series);
            res.setHeader('Content-Disposition', `attachment; filename="monthly_revenue_expense_${Date.now()}.xlsx"`);
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            await workbook.xlsx.write(res);
            return res.end();
        }

        return res.json(payload);
    } catch (err) {
        console.error('getAdminDashboard error:', err);
        return res.status(500).json({ error: err.message });
    }
};
// Compact profit/loss endpoint for charts / reports
exports.getProfitLossSummary = async (req, res) => {
    try {
        const months = parseInt(req.query.months || '3', 10);
        const series = await buildRevenueExpenseSeries(months);
        const totalRevenue = series.reduce((s, r) => s + (r.revenue || 0), 0);
        const totalExpense = series.reduce((s, r) => s + (r.expense || 0), 0);
        const payrollAgg = await prisma.payroll.aggregate({ _sum: { totalSalary: true } });
        const totalPayroll = Number(payrollAgg._sum.totalSalary || 0);
        const net = Number((totalRevenue - totalExpense - totalPayroll).toFixed(2));

        return res.json({ months, totalRevenue, totalExpense, totalPayroll, net, series });
    } catch (err) {
        console.error('getProfitLossSummary error', err);
        return res.status(500).json({ error: err.message });
    }
};


/**
 * GET /api/dashboard/teacher
 * personal dashboard for a teacher (req.user.id => userId)
 */
exports.getTeacherDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        // find teacher profile
        const teacher = await prisma.teacherProfile.findUnique({ where: { userId } });
        if (!teacher) return res.status(404).json({ error: 'Teacher profile not found' });

        const cacheKey = `dashboard_teacher_${teacher.id}`;
        const cached = cache.get(cacheKey);
        if (cached) return res.json(cached);

        // attendance % for last 30 days for this teacher
        const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const presentCount = await prisma.teacherAttendance.count({ where: { teacherId: teacher.id, status: 'PRESENT', createdAt: { gte: thirtyDaysAgo } } });
        const totalCount = await prisma.teacherAttendance.count({ where: { teacherId: teacher.id, createdAt: { gte: thirtyDaysAgo } } });
        const attendancePercent = totalCount === 0 ? null : Number(((presentCount / totalCount) * 100).toFixed(2));

        // classes today (map dayOfWeek)
        const todayDOW = new Date().getDay(); // 0-6
        const classesToday = await prisma.timetable.findMany({
            where: { teacherId: teacher.id, dayOfWeek: String(todayDOW), deletedAt: null },
            include: { course: true }
        });

        // pending grading: example counting quiz submissions for teacher's courses where 'graded' = false
        // adjust field names to your schema; using QuizSubmission.graderId or similar may be needed
        let pendingGradingCount = 0;
        try {
            const teacherCourseIds = (await prisma.course.findMany({ where: { teacherId: teacher.id }, select: { id: true } })).map(c => c.id);
            if (teacherCourseIds.length) {
                pendingGradingCount = await prisma.quizSubmission.count({ where: { courseId: { in: teacherCourseIds }, graded: false } });
            }
        } catch (e) {
            // fallback 0
            pendingGradingCount = 0;
        }

        // subjectPerformance: average marks per course taught by teacher (if results exist)
        let subjectPerformance = [];
        try {
            const perf = await prisma.result.groupBy({
                by: ['courseId'],
                where: { course: { teacherId: teacher.id } },
                _avg: { marks: true },
            });
            // fetch course titles
            const courseIds = perf.map(p => p.courseId);
            const courses = courseIds.length ? await prisma.course.findMany({ where: { id: { in: courseIds } }, select: { id: true, title: true } }) : [];
            subjectPerformance = perf.map(p => {
                const c = courses.find(x => x.id === p.courseId);
                return { courseId: p.courseId, courseTitle: c?.title || null, avgMarks: Number((p._avg.marks || 0).toFixed(2)) };
            });
        } catch (e) {
            subjectPerformance = [];
        }

        const payload = {
            teacherId: teacher.id,
            userId,
            attendancePercent,
            classesToday,
            pendingGradingCount,
            subjectPerformance,
            recentAnnouncements: await prisma.announcement.findMany({ take: 5, orderBy: { createdAt: 'desc' } })
        };

        cache.set(cacheKey, payload, 60); // cache teacher dashboard 60s
        return res.json(payload);
    } catch (err) {
        console.error('getTeacherDashboard error:', err);
        return res.status(500).json({ error: err.message });
    }
};

/**
 * GET /api/dashboard/student
 * personal dashboard for student (req.user.id => userId)
 */
exports.getStudentDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const student = await prisma.studentProfile.findUnique({ where: { userId } });
        if (!student) return res.status(404).json({ error: 'Student profile not found' });

        const cacheKey = `dashboard_student_${student.id}`;
        const cached = cache.get(cacheKey);
        if (cached) return res.json(cached);

        // attendance percent (student) - simple approach: count present/total
        const attTotal = await prisma.attendance.count({ where: { studentId: student.id } });
        const attPresent = await prisma.attendance.count({ where: { studentId: student.id, status: 'PRESENT' } });
        const attendancePercent = attTotal === 0 ? null : Number(((attPresent / attTotal) * 100).toFixed(2));

        // due challans
        const dueChallans = await prisma.feeChallan.findMany({
            where: { studentId: student.id, status: { not: 'PAID' } },
            orderBy: { dueDate: 'asc' }
        });

        // results summary
        const results = await prisma.result.findMany({
            where: { studentId: student.id },
            include: { course: { select: { id: true, title: true } } }
        });

        const payload = {
            studentId: student.id,
            attendancePercent,
            dueChallans,
            results,
            recentAnnouncements: await prisma.announcement.findMany({ take: 5, orderBy: { createdAt: 'desc' } })
        };

        cache.set(cacheKey, payload, 60);
        return res.json(payload);
    } catch (err) {
        console.error('getStudentDashboard error:', err);
        return res.status(500).json({ error: err.message });
    }
};
// ==============================
// 🌐 UNIVERSAL DASHBOARD HANDLER
// ==============================
exports.getDashboard = async (req, res) => {
    try {
        const { role } = req.user;

        if (role === 'admin') {
            // Admin dashboard
            const totalStudents = await prisma.studentProfile.count();
            const totalTeachers = await prisma.teacherProfile.count();
            const totalCourses = await prisma.course.count();

            // Fee summary
            const totalPaid = await prisma.feeChallan.aggregate({ _sum: { amount: true }, where: { status: 'Paid' } });
            const totalUnpaid = await prisma.feeChallan.aggregate({ _sum: { amount: true }, where: { status: 'Unpaid' } });

            // Expense summary
            const totalExpenses = await prisma.expense.aggregate({ _sum: { amount: true } });

            // Announcements
            const announcements = await prisma.announcement.findMany({
                orderBy: { createdAt: 'desc' },
                take: 3,
                select: { id: true, title: true, body: true, createdAt: true },
            });

            return res.json({
                role: 'admin',
                totalStudents,
                totalTeachers,
                totalCourses,
                totalRevenue: totalPaid._sum.amount || 0,
                pendingRevenue: totalUnpaid._sum.amount || 0,
                totalExpenses: totalExpenses._sum.amount || 0,
                announcements,
            });
        }

        if (role === 'teacher') {
            // Teacher dashboard
            const userId = req.user.id;
            const teacher = await prisma.teacherProfile.findUnique({
                where: { userId },
                include: { courses: true },
            });
            const courses = teacher?.courses || [];

            const totalCourses = courses.length;
            const totalStudents = await prisma.studentProfile.count({ where: { courses: { some: { id: { in: courses.map(c => c.id) } } } } });

            const attendanceRecords = await prisma.teacherAttendance.findMany({
                where: { teacherId: teacher.id },
            });
            const presentDays = attendanceRecords.filter(a => a.status === 'Present').length;
            const attendancePercent = attendanceRecords.length > 0 ? ((presentDays / attendanceRecords.length) * 100).toFixed(1) : 0;

            const announcements = await prisma.announcement.findMany({
                orderBy: { createdAt: 'desc' },
                take: 3,
                select: { id: true, title: true, body: true, createdAt: true },
            });

            return res.json({
                role: 'teacher',
                totalCourses,
                totalStudents,
                attendancePercent,
                announcements,
            });
        }

        if (role === 'student') {
            // Student dashboard
            const userId = req.user.id;
            const student = await prisma.studentProfile.findUnique({
                where: { userId },
                include: {
                    attendances: true,
                    FeeChallan: true,
                    results: true,
                },
            });

            const totalClasses = student.attendances.length;
            const presentClasses = student.attendances.filter(a => a.status === 'Present').length;
            const attendancePercentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(1) : 0;

            const unpaidChallans = student.FeeChallan.filter(ch => ch.status !== 'Paid');
            const feeStatus = unpaidChallans.length > 0 ? 'Unpaid' : 'Paid';

            const totalResults = student.results.length;
            const averageMarks = totalResults > 0
                ? (student.results.reduce((acc, r) => acc + r.marks, 0) / totalResults).toFixed(1)
                : 0;

            const announcements = await prisma.announcement.findMany({
                orderBy: { createdAt: 'desc' },
                take: 3,
                select: { id: true, title: true, body: true, createdAt: true },
            });

            return res.json({
                role: 'student',
                attendancePercentage,
                feeStatus,
                averageMarks,
                announcements,
            });
        }

        return res.status(403).json({ error: 'Unauthorized role' });
    } catch (error) {
        console.error('Error in getDashboard:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getProfitLossSummary = async (req, res) => {
    try {
        const revAgg = await prisma.payment.aggregate({ _sum: { amountPaid: true } });
        const totalRevenue = Number(revAgg._sum.amountPaid || 0);

        const expAgg = await prisma.expense.aggregate({ _sum: { amount: true } });
        const totalExpense = Number(expAgg._sum.amount || 0);

        // payroll aggregation: adapt field name to your payroll model
        const payrollAgg = await prisma.payroll.aggregate({ _sum: { amountPaid: true } }).catch(() => ({ _sum: { amountPaid: 0 } }));
        const totalPayroll = Number(payrollAgg._sum.amountPaid || 0);

        const netProfit = totalRevenue - totalExpense - totalPayroll;

        return res.json({
            totalRevenue,
            totalExpense,
            totalPayroll,
            netProfit
        });
    } catch (err) {
        console.error('getProfitLossSummary error:', err);
        return res.status(500).json({ error: err.message });
    }
};
// 📊 Revenue vs Expenses vs Payroll (Month-wise)
exports.getFinanceGraph = async (req, res) => {
    try {
        const year = parseInt(req.query.year) || new Date().getFullYear();

        const data = [];

        for (let month = 0; month < 12; month++) {
            const start = new Date(year, month, 1);
            const end = new Date(year, month + 1, 0);

            // 1️⃣ Revenue (Paid Fees)
            const revenue = await prisma.payment.aggregate({
                _sum: { amountPaid: true },
                where: {
                    paymentDate: { gte: start, lte: end }
                }
            });

            // 2️⃣ Expenses
            const expenses = await prisma.expense.aggregate({
                _sum: { amount: true },
                where: {
                    date: { gte: start, lte: end }
                }
            });

            // 3️⃣ Payroll
            const payroll = await prisma.payroll.aggregate({
                _sum: { totalSalary: true },
                where: {
                    month: month + 1,
                    year: year
                }
            });


            data.push({
                month: start.toLocaleString('default', { month: 'short' }),
                revenue: revenue._sum.amountPaid || 0,
                expenses: expenses._sum.amount || 0,
                payroll: payroll._sum.totalSalary || 0
            });
        }

        res.json({ year, data });

    } catch (error) {
        console.error("Finance Graph Error:", error);
        res.status(500).json({ error: "Failed to load finance graph" });
    }
};
// =====================================
// DETAILED PROFIT & LOSS BREAKDOWN
// =====================================
exports.getProfitLossDetails = async (req, res) => {
    try {
        // ===== REVENUE =====
        const payments = await prisma.payment.findMany({
            select: {
                amountPaid: true,
                paymentDate: true
            }
        });

        const revenueByMonth = {};
        payments.forEach(p => {
            const d = new Date(p.paymentDate);
            const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
            revenueByMonth[key] = (revenueByMonth[key] || 0) + p.amountPaid;
        });

        const revenueBreakdown = Object.entries(revenueByMonth).map(
            ([month, total]) => ({ month, total })
        );

        const totalRevenue = revenueBreakdown.reduce((s, r) => s + r.total, 0);

        // ===== EXPENSE =====
        const expenseByCategory = await prisma.expense.groupBy({
            by: ['category'],
            _sum: { amount: true }
        });

        const totalExpense = expenseByCategory.reduce(
            (s, e) => s + (e._sum.amount || 0), 0
        );

        // ===== PAYROLL =====
        const payrollByMonth = await prisma.payroll.groupBy({
            by: ['month', 'year'],
            _sum: { totalSalary: true }
        });

        const totalPayroll = payrollByMonth.reduce(
            (s, p) => s + (p._sum.totalSalary || 0), 0
        );

        // ===== RESPONSE =====
        res.json({
            revenue: {
                total: totalRevenue,
                breakdown: revenueBreakdown
            },
            expenses: {
                total: totalExpense,
                breakdown: expenseByCategory
            },
            payroll: {
                total: totalPayroll,
                breakdown: payrollByMonth
            },
            insights: {
                payrollRatio: totalRevenue
                    ? ((totalPayroll / totalRevenue) * 100).toFixed(2) + "%"
                    : "0%",
                expenseRatio: totalRevenue
                    ? ((totalExpense / totalRevenue) * 100).toFixed(2) + "%"
                    : "0%"
            }
        });

    } catch (err) {
        console.error('ProfitLossDetails error:', err);
        res.status(500).json({ error: err.message });
    }
};
exports.getRevenueBreakdown = async (req, res) => {
    try {
        const payments = await prisma.payment.findMany({
            select: {
                amountPaid: true,
                paymentDate: true
            }
        });

        const monthlyMap = {};

        payments.forEach(p => {
            const date = new Date(p.paymentDate);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            monthlyMap[key] = (monthlyMap[key] || 0) + Number(p.amountPaid);
        });

        const breakdown = Object.entries(monthlyMap)
            .map(([month, total]) => ({ month, total }))
            .sort((a, b) => a.month.localeCompare(b.month));

        const totalRevenue = breakdown.reduce((s, r) => s + r.total, 0);

        res.json({
            totalRevenue,
            breakdown
        });
    } catch (error) {
        console.error("Revenue Breakdown Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.getExpenseBreakdown = async (req, res) => {
    try {
        const expenses = await prisma.expense.findMany({
            select: {
                amount: true,
                category: true,
                date: true
            }
        });

        let totalExpense = 0;
        const categoryMap = {};
        const monthlyMap = {};

        expenses.forEach(e => {
            totalExpense += Number(e.amount);

            // Category breakdown
            categoryMap[e.category] = (categoryMap[e.category] || 0) + Number(e.amount);

            // Monthly breakdown
            const d = new Date(e.date);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            monthlyMap[key] = (monthlyMap[key] || 0) + Number(e.amount);
        });

        const byCategory = Object.entries(categoryMap).map(
            ([category, amount]) => ({ category, amount })
        );

        const monthlyTrend = Object.entries(monthlyMap)
            .map(([month, amount]) => ({ month, amount }))
            .sort((a, b) => a.month.localeCompare(b.month));

        res.json({
            totalExpense,
            byCategory,
            monthlyTrend
        });
    } catch (error) {
        console.error("Expense Breakdown Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
