const prisma = require('../prismaclient');
const { createActivity } = require('./activityController');


// ✅ Mark attendance (Teacher/Admin only)
exports.markAttendance = async (req, res) => {
    try {
        const { studentId, courseId, status } = req.body;

        if (!studentId || !courseId || !status) {
            return res.status(400).json({
                error: 'studentId, courseId, and status are required',
            });
        }

        // ✅ Check if student & course exist
        const student = await prisma.studentProfile.findUnique({
            where: { id: Number(studentId) },
        });
        const course = await prisma.course.findUnique({
            where: { id: Number(courseId) },
        });

        if (!student || !course) {
            return res.status(404).json({ error: 'Student or Course not found' });
        }

        // ✅ Prevent duplicate attendance for same student/course/date
        const existing = await prisma.attendance.findFirst({
            where: {
                studentId: Number(studentId),
                courseId: Number(courseId),
                date: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0)), // same day check
                    lt: new Date(new Date().setHours(23, 59, 59, 999)),
                },
            },
        });

        if (existing) {
            return res.status(400).json({
                error: 'Attendance already marked for this student today',
            });
        }

        // ✅ Mark attendance
        const attendance = await prisma.attendance.create({
            data: {
                studentId: Number(studentId),
                courseId: Number(courseId),
                status,
                markedById: req.user.userId,
            },
            include: {
                student: { include: { user: true } },
                course: true,
                markedBy: true,
            },
        });
        // ===== ACTIVITY LOGGING =====
        await createActivity({
            userId: req.user.userId,                  // Teacher/Admin marking attendance
            action: 'CREATE_ATTENDANCE',             // Action type
            entity: 'Attendance',                     // Model affected
            entityId: attendance.id,                  // Attendance ID
            details: `Marked ${status} for student ${attendance.student.user.name} in course ${attendance.course.title} on ${attendance.date.toDateString()}`,
            ip: req.ip
        });

        res.json({
            message: '✅ Attendance marked successfully',
            attendance,
        });
    } catch (err) {
        console.error('Error marking attendance:', err);
        res
            .status(500)
            .json({ error: 'Server error while marking attendance' });
    }
};

// ✅ Get attendance of logged-in student
exports.getMyAttendance = async (req, res) => {
    try {
        const student = await prisma.studentProfile.findUnique({
            where: { userId: req.user.userId },
        });

        if (!student) {
            return res
                .status(404)
                .json({ error: 'Student record not found for this user' });
        }

        const attendanceRecords = await prisma.attendance.findMany({
            where: { studentId: student.id },
            include: { course: true, markedBy: true },
            orderBy: { date: 'desc' },
        });

        res.json({ attendance: attendanceRecords });
    } catch (err) {
        console.error('Error fetching student attendance:', err);
        res
            .status(500)
            .json({ error: 'Server error while fetching attendance' });
    }
};

// ✅ Get attendance of a specific student (Admin/Teacher)
exports.getStudentAttendance = async (req, res) => {
    try {
        const studentId = parseInt(req.params.id);

        const student = await prisma.studentProfile.findUnique({
            where: { id: studentId },
            include: { user: true },
        });

        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const attendance = await prisma.attendance.findMany({
            where: { studentId },
            include: { course: true, markedBy: true },
            orderBy: { date: 'desc' },
        });

        res.json({
            studentId,
            studentName: student.user.name,
            attendance,
        });
    } catch (err) {
        console.error('Error fetching student attendance:', err);
        res
            .status(500)
            .json({ error: 'Server error while fetching attendance' });
    }
};
