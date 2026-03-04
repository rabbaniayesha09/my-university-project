const path = require('path');
require('dotenv').config();

// Validate required environment variables
if (!process.env.JWT_SECRET) {
    console.error('❌ ERROR: JWT_SECRET is not set in environment variables!');
    console.error('   Please set JWT_SECRET in your .env file');
    process.exit(1);
}

if (!process.env.DATABASE_URL) {
    console.error('❌ ERROR: DATABASE_URL is not set in environment variables!');
    console.error('   Please set DATABASE_URL in your .env file');
    process.exit(1);
}

// load scheduled jobs (no need to assign)
require('./jobs/monthlyReports');

const express = require('express');
const cors = require('cors');
const http = require('http');
const app = express();
const server = http.createServer(app); // ✅ needed for socket.io
const { Server } = require('socket.io');

const io = new Server(server, {
    cors: {
        origin: "*", // or specify your frontend like "http://localhost:3000"
        methods: ["GET", "POST"],
    },
});

let onlineUsers = {}; // store connected users

io.on('connection', (socket) => {
    console.log('⚡ User connected:', socket.id);

    // register user with userId from frontend
    socket.on('register', (userId) => {
        onlineUsers[userId] = socket.id;
        console.log(`✅ Registered user ${userId} with socket ${socket.id}`);
    });

    socket.on('disconnect', () => {
        console.log('❌ User disconnected:', socket.id);
        for (const [userId, sockId] of Object.entries(onlineUsers)) {
            if (sockId === socket.id) delete onlineUsers[userId];
        }
    });
});

app.set('io', io);
app.set('onlineUsers', onlineUsers);

const activityRoutes = require('./routes/activityRoutes');
app.use('/api/activity', activityRoutes);
const cron = require('node-cron');
const { runOverdueCheck } = require('./controllers/feeChallanController'); // re-use controller function we added


// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const studentRoutes = require('./routes/student');
const teacherRoutes = require('./routes/teacher');
const adminRoutes = require('./routes/admin');
const courseRoutes = require('./routes/course');
const enrollmentRoutes = require('./routes/enrollment');
const attendanceRoutes = require('./routes/attendance');
const teacherAttendanceRoutes = require("./routes/teacherAttendance");
const adminAttendanceSummaryRoutes = require('./routes/adminAttendanceSummary');
const studentAttendanceSummaryRoutes = require('./routes/studentAttendanceSummary');
const announcementRoutes = require('./routes/announcement');
const resultRoutes = require('./routes/resultRoutes');
const quizRoutes = require("./routes/quizRoutes");
const feeChallanRoutes = require('./routes/feeChallanRoutes');
const feeStructureRoutes = require('./routes/feeStructureRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const payrollRoutes = require('./routes/payrollroutes');
const payrollAnalyticsRoutes = require('./routes/payrollAnalyticsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
require('./utils/reportScheduler');
const reportRoutes = require('./routes/reportRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const feeRecoveryRoutes = require('./routes/feeRecoveryRoutes');
const studentDashboardRoutes = require('./routes/studentDashboardRoutes');
const subjectAnalyticsRoutes = require('./routes/subjectAnalyticsRoutes');

const admissionRoutes = require('./routes/admissionRoutes');

// CORS configuration - restrict to specific origins in production
app.use(cors({
    origin: process.env.FRONTEND_URL || '*', // Use specific URL in production
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/assets', express.static(path.join(__dirname, '../assets')));

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Base route
app.get('/', (req, res) => res.send('LMS backend running'));

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/course', courseRoutes);
app.use('/api/enrollment', enrollmentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use("/api/teacher-attendance", teacherAttendanceRoutes);
app.use('/api/admin/attendance', adminAttendanceSummaryRoutes);
app.use('/api/student-attendance', studentAttendanceSummaryRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/feeChallan', feeChallanRoutes);
app.use('/api/feeStructure', feeStructureRoutes);
app.use('/api', expenseRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/payroll/analytics', payrollAnalyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/feeRecovery', feeRecoveryRoutes);
app.use('/api/studentDashboard', studentDashboardRoutes);
app.use('/api/teacher-analytics', require('./routes/teacherAnalyticsRoutes'));
app.use('/api/studentAnalytics', require('./routes/studentAnalyticsRoutes'));
app.use('/api/analytics/subjects', subjectAnalyticsRoutes);
app.use('/api/admissions', admissionRoutes);



// Schedule overdue checker
// Cron expression from env (optional) or default daily at 02:00 server time.
const OVERDUE_CRON = process.env.OVERDUE_CRON || '0 2 * * *'; // every day at 02:00
cron.schedule(OVERDUE_CRON, async () => {
    try {
        console.log(`[Cron] Running overdue check (${new Date().toISOString()})`);
        const res = await runOverdueCheck();
        console.log(`[Cron] Overdue check result:`, res);
    } catch (err) {
        console.error('[Cron] Error running overdue check:', err);
    }
});



// Start server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
