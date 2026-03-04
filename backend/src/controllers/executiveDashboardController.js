// src/controllers/executiveDashboardController.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getExecutiveDashboard = async (req, res) => {
    try {
        const [
            students,
            teachers,
            paidFees,
            expenseAgg,
            payrollAgg,
            courses
        ] = await Promise.all([



            prisma.studentProfile.count(),

            prisma.teacherProfile.count(),

            prisma.feeChallan.aggregate({
                _sum: { amount: true },
                where: { status: "PAID" }
            }),

            prisma.expense.aggregate({
                _sum: { amount: true }
            }),

            prisma.payroll.aggregate({
                _sum: { totalSalary: true }
            }),


            prisma.course.findMany({
                include: {
                    results: true
                }
            })
        ]);

        const studentData = await prisma.studentProfile.findMany({
            include: {
                attendances: true,
                QuizSubmission: true,
                FeeChallan: true
            }
        });




        const revenue = Number(paidFees._sum.amount || 0);
        const expenses = Number(expenseAgg._sum.amount || 0);
        const payroll = Number(payrollAgg._sum.totalSalary || 0);
        const profit = revenue - (expenses + payroll);
        let poorSubjects = 0;
        let highRiskStudents = 0;

        studentData.forEach(student => {

            const attendancePercent = student.attendances.length
                ? (student.attendances.filter(a => a.status === "PRESENT").length / student.attendances.length) * 100
                : 100;

            const avgMarks = student.QuizSubmission.length
                ? student.QuizSubmission.reduce((sum, q) => sum + q.marks, 0) / student.QuizSubmission.length
                : 0;

            const unpaidChallans = student.FeeChallan.filter(c => c.status !== "PAID").length;

            if (attendancePercent < 70 || avgMarks < 40 || unpaidChallans > 0) {
                highRiskStudents++;
            }
        });


        courses.forEach(course => {
            if (course.results.length === 0) return;

            const total = course.results.length;
            const passed = course.results.filter(r => r.marks >= 40).length;
            const passRate = (passed / total) * 100;

            if (passRate < 50) {
                poorSubjects++;
            }
        });

        res.json({
            students,
            teachers,
            revenue,
            expenses,
            payroll,
            profit,
            highRiskStudents,
            poorSubjects
        });

    } catch (error) {
        console.error("Executive Dashboard Error:", error);
        res.status(500).json({ error: error.message });
    }
};
