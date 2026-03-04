# 📚 LMS Backend - Complete Codebase Analysis

## 🏗️ **PROJECT STRUCTURE**

This is a **Learning Management System (LMS)** backend built with:
- **Framework**: Express.js (Node.js)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io for notifications
- **Task Scheduling**: node-cron for automated tasks
- **File Upload**: Multer
- **PDF Generation**: PDFKit
- **Email**: Nodemailer (Ethereal for testing)
- **Caching**: Node-cache
- **Reports**: JSON2CSV, ExcelJS

---

## 📂 **DIRECTORY STRUCTURE**

```
backend/
├── src/
│   ├── controllers/        (40 controller files)
│   ├── routes/            (31 route files)
│   ├── middlewares/       (2 middleware files)
│   ├── services/          (1 service file)
│   ├── utils/             (5 utility files)
│   ├── jobs/              (1 scheduled job)
│   └── index.js           (Main entry point)
├── prisma/
│   ├── schema.prisma      (Database schema)
│   └── migrations/        (12 migration files)
├── uploads/               (File uploads directory)
├── exports/               (Generated reports)
├── pdfs/                  (Generated PDFs)
└── assets/                (Static assets)
```

---

## 🔐 **AUTHENTICATION & AUTHORIZATION**

### Middleware (`src/middlewares/authmiddleware.js`)
- **authMiddleware**: Validates JWT tokens from Authorization header
- **requireRole**: Role-based access control (admin, teacher, student)

### Authentication Routes (`/api/auth`)
- `POST /api/auth/register` - Public registration
- `POST /api/auth/login` - User login (returns JWT token)

---

## 👥 **USER MANAGEMENT**

### Routes (`/api/users`)
- `POST /api/users` - Admin: Create user
- `GET /api/users` - Admin: List all users

### Controllers
- `usercontroller.js`: createUser, listUsers

---

## 🎓 **STUDENT MODULE**

### Routes (`/api/student`)
- `GET /api/student/profile` - Get student profile
- `GET /api/student/attendance` - Get attendance (placeholder)
- `GET /api/student/fees` - Get fee information (placeholder)

### Student Dashboard (`/api/studentDashboard`)
- `GET /api/studentDashboard` - Complete student dashboard data

### Student Analytics (`/api/studentAnalytics`)
- `GET /api/studentAnalytics/risk` - Admin: Get student risk list

---

## 👨‍🏫 **TEACHER MODULE**

### Routes (`/api/teacher`)
- `GET /api/teacher/profile` - Get teacher profile
- `GET /api/teacher/schedule` - Get teacher schedule (placeholder)
- `GET /api/teacher/students` - Get teacher's students (placeholder)

### Teacher Analytics (`/api/teacher-analytics`)
- `GET /api/teacher-analytics/cost-summary` - Admin: Teacher cost summary
- `GET /api/teacher-analytics/performance` - Admin: Teacher performance analytics
- `GET /api/teacher-analytics/roi` - Admin: Teacher ROI analysis

---

## 🛡️ **ADMIN MODULE**

### Routes (`/api/admin`)
- `GET /api/admin/dashboard` - Admin dashboard summary
- `GET /api/admin/users` - List all users
- `DELETE /api/admin/user/:id` - Delete user
- `POST /api/admin/create-user` - Create user with profile

### Admin Dashboard (`/api/dashboard/admin`)
- `GET /api/dashboard/admin` - Complete admin dashboard
- `GET /api/dashboard/admin/kpis` - Admin KPI metrics
- `GET /api/dashboard/finance/summary` - Financial summary
- `GET /api/dashboard/finance/graph` - Financial graphs
- `GET /api/dashboard/finance/details` - Financial details
- `GET /api/dashboard/finance/revenue-breakdown` - Revenue breakdown
- `GET /api/dashboard/finance/expense-breakdown` - Expense breakdown

---

## 📚 **COURSE MANAGEMENT**

### Routes (`/api/course`)
- `POST /api/course` - Admin: Create course
- `GET /api/course` - Get all courses (all authenticated users)

### Controllers
- `course.js`: Course creation with activity logging

---

## 📝 **ENROLLMENT MANAGEMENT**

### Routes (`/api/enrollment`)
- `POST /api/enrollment` - Admin: Enroll student in course
- `GET /api/enrollment/student/:studentId` - Get student enrollments

### Controllers
- `enrollment.js`: Enrollment with activity logging

---

## ✅ **ATTENDANCE MANAGEMENT**

### Student Attendance (`/api/attendance`)
- `POST /api/attendance/mark` - Teacher/Admin: Mark attendance
- `GET /api/attendance/my` - Student: Get own attendance
- `GET /api/attendance/student/:id` - Teacher/Admin: Get specific student attendance
- `GET /api/attendance/all` - Admin: Get all attendance records
- `GET /api/attendance/my-courses` - Teacher: Get attendance for own courses
- `GET /api/attendance/me` - Student: Get own attendance
- `GET /api/attendance/summary` - Student: Get attendance summary by course

### Teacher Attendance (`/api/teacher-attendance`)
- `POST /api/teacher-attendance/mark` - Admin/Teacher: Mark teacher attendance
- `GET /api/teacher-attendance/all` - Admin: View all teacher attendance
- `GET /api/teacher-attendance/my` - Teacher: View own attendance
- `GET /api/teacher-attendance/summary` - Admin: Teacher attendance summary

### Attendance Summaries
- `GET /api/admin/attendance/summary` - Admin: Both student & teacher summary
- `GET /api/student-attendance/admin-summary` - Admin: All students summary
- `GET /api/student-attendance/teacher-summary` - Teacher: Their students summary
- `GET /api/student-attendance/my-summary` - Student: Own summary

### Controllers
- `attendancecontroller.js`: Mark attendance, get attendance records

---

## 📢 **ANNOUNCEMENTS**

### Routes (`/api/announcements`)
- `POST /api/announcements` - Admin: Create announcement
- `GET /api/announcements` - Get all announcements (authenticated)
- `POST /api/announcements/:id` - Admin: Update announcement
- `DELETE /api/announcements/:id` - Admin: Delete announcement

### Controllers
- `announcementController.js`: createAnnouncement, getAllAnnouncements, updateAnnouncement, deleteAnnouncement

---

## 📊 **RESULTS MANAGEMENT**

### Routes (`/api/results`)
- `POST /api/results` - Teacher/Admin: Create result
- `GET /api/results` - Get all results
- `GET /api/results/my` - Student: Get own results
- `GET /api/results/:id` - Get specific result
- `PUT /api/results/:id` - Teacher/Admin: Update result
- `DELETE /api/results/:id` - Admin: Delete result
- `GET /api/results/course/:courseId` - Get results by course
- `GET /api/results/pdf/:studentId` - Generate result PDF
- `GET /api/results/summary/:studentId` - Get student result summary
- `GET /api/results/course-summary/:courseId` - Get course result summary

### Controllers
- `resultController.js`: Full CRUD + PDF generation + summaries

---

## 🧪 **QUIZ MANAGEMENT**

### Routes (`/api/quiz`)
- `POST /api/quiz` - Create quiz
- `POST /api/quiz/:quizId/questions` - Add questions to quiz
- `POST /api/quiz/:quizId/submit` - Student: Submit quiz
- `POST /api/quiz/submission/:submissionId/grade` - Teacher: Grade submission
- `GET /api/quiz/:quizId/details` - Get quiz details
- `GET /api/quiz/:quizId/analytics` - Get quiz analytics
- `GET /api/quiz/:quizId/analytics/questions` - Get question analytics
- `PUT /api/quiz/:quizId/extend` - Extend quiz due date

### Controllers
- `quizController.js`: Quiz creation, submission, grading, analytics

---

## 💰 **FEE MANAGEMENT**

### Fee Challan (`/api/feeChallan`)
- `POST /api/feeChallan/create` - Create fee challan
- `GET /api/feeChallan/student/:studentId` - Get student challans
- `PUT /api/feeChallan/:challanId/pay` - Mark challan as paid
- `GET /api/feeChallan/:challanId/pdf` - Generate challan PDF
- `PUT /api/feeChallan/:challanId/upload-proof` - Student: Upload payment proof
- `PUT /api/feeChallan/:challanId/verify` - Admin: Verify payment proof
- `POST /api/feeChallan/structure/create` - Create fee structure
- `PUT /api/feeChallan/structure/:id` - Update fee structure
- `GET /api/feeChallan/structure/all` - Get all fee structures

### Fee Structure (`/api/feeStructure`)
- `POST /api/feeStructure/fee-structure` - Admin: Create fee structure
- `PUT /api/feeStructure/fee-structure/:id` - Admin: Update fee structure
- `GET /api/feeStructure/fee-structures` - Get all fee structures

### Fee Recovery (`/api/feeRecovery`)
- `GET /api/feeRecovery/pending` - Admin/Finance: Get pending fees
- `POST /api/feeRecovery/send-reminder` - Admin/Finance: Send fee reminder
- `GET /api/feeRecovery/summary` - Admin: Recovery summary
- `GET /api/feeRecovery/reminder/logs` - Admin: Fee reminder logs

### Controllers
- `feeChallanController.js`: Challan creation, payment, PDF generation, verification
- `feeStructureController.js`: Fee structure management
- `feeRecoveryController.js`: Fee recovery and reminders
- `feeRecoverySummaryController.js`: Recovery summaries

---

## 💵 **FINANCIAL MANAGEMENT**

### Expenses (`/api/expense`)
- `GET /api/expense` - Get all expenses
- `GET /api/expense/:id` - Get specific expense
- `POST /api/expense` - Create expense
- `PUT /api/expense/:id` - Update expense
- `DELETE /api/expense/:id` - Delete expense

### Payroll (`/api/payroll`)
- `POST /api/payroll` - Admin: Create payroll
- `GET /api/payroll` - Admin: Get all payrolls
- `GET /api/payroll/summary` - Admin: Payroll summary
- `GET /api/payroll/analytics` - Admin: Payroll analytics
- `GET /api/payroll/filter` - Admin: Filter payrolls
- `GET /api/payroll/:id` - Admin: Get specific payroll
- `PUT /api/payroll/:id` - Admin: Update payroll
- `PATCH /api/payroll/:id/pay` - Admin: Mark as paid
- `DELETE /api/payroll/:id` - Admin: Delete payroll
- `PATCH /api/payroll/bulk-pay` - Admin: Mark all as paid
- `GET /api/payroll/report/monthly` - Admin: Generate monthly payroll report
- `GET /api/payroll/analytics/monthly` - Admin: Monthly payroll cost
- `GET /api/payroll/export` - Export payroll data

### Payroll Analytics (`/api/payroll/analytics`)
- `GET /api/payroll/analytics/summary` - Admin: Payroll summary (month/year filter)

### Controllers
- `expenseController.js`: Expense CRUD operations
- `payrollController.js`: Payroll CRUD, analytics, reports
- `payrollAnalyticsController.js`: Payroll analytics

---

## 📅 **TIMETABLE MANAGEMENT**

### Routes (`/api/timetable`)
- `POST /api/timetable` - Admin: Create timetable entry
- `GET /api/timetable` - Admin: Get all timetables
- `PUT /api/timetable/:id` - Admin: Update timetable
- `DELETE /api/timetable/:id` - Admin: Delete timetable
- `GET /api/timetable/calendar` - Admin/Teacher: Get calendar view
- `GET /api/timetable/teacher-grid` - Admin/Teacher: Get teacher grid view
- `GET /api/timetable/teacher/:id` - Teacher/Admin: Get timetable by teacher
- `GET /api/timetable/student/:id` - Student/Admin: Get timetable by student

### Controllers
- `timetableController.js`: Timetable CRUD + calendar/grid views

---

## 📈 **ANALYTICS & REPORTS**

### Analytics (`/api/analytics`)
- `GET /api/analytics/payments/summary` - Admin: Payment summary
- `GET /api/analytics/payments/monthly` - Admin: Monthly revenue time-series
- `GET /api/analytics/payments/top-debtors` - Admin: Top debtors
- `GET /api/analytics/payments/aging` - Admin: Aging report
- `GET /api/analytics/teacher-subject-effectiveness` - Teacher subject effectiveness
- `GET /api/analytics/executive-dashboard` - Executive dashboard
- `GET /api/analytics/monthly/overview` - Monthly overview
- `GET /api/analytics/admissions/funnel` - Admission funnel analytics
- `GET /api/analytics/demographics/areas` - Area demographics
- `GET /api/analytics/areas/trend` - Area trends
- `GET /api/analytics/areas/performance` - Area performance
- `GET /api/analytics/areas/fee-risk` - Area fee risk
- `GET /api/analytics/areas/risk` - Area risk analysis
- `GET /api/analytics/areas/student-trend` - Area student trends
- `GET /api/analytics/areas/executive-dashboard` - Executive area dashboard
- `GET /api/analytics/areas/trend/export` - Export area trends CSV
- `GET /api/analytics/areas/performance/export` - Export area performance Excel

### Subject Analytics (`/api/analytics/subjects`)
- `GET /api/analytics/subjects/trends` - Admin: Subject trends

### Reports (`/api/reports`)
- `GET /api/reports` - Admin: List all reports
- `GET /api/reports/download/:name` - Admin: Download report

### Controllers (Analytics)
- `analyticsController.js`: Payment analytics, revenue tracking
- `admissionAnalyticsController.js`: Admission funnel analytics
- `areaAnalyticsController.js`: Area demographics
- `areaTrendController.js`: Area trends
- `areaPerformanceController.js`: Area performance metrics
- `areaFeeRiskController.js`: Area fee risk analysis
- `areaRiskController.js`: Area risk assessment
- `areaStudentTrendController.js`: Student trends by area
- `executiveDashboardController.js`: Executive dashboard data
- `executiveAreaDashboardController.js`: Executive area dashboard
- `teacherSubjectAnalyticsController.js`: Teacher-subject effectiveness
- `subjectAnalyticsController.js`: Subject trends
- `teacherAnalyticsController.js`: Teacher cost summaries
- `teacherPerformanceController.js`: Teacher performance
- `teacherROIController.js`: Teacher ROI analysis
- `studentRiskController.js`: Student risk assessment
- `adminKPIController.js`: Admin KPI metrics
- `areaExportExcelController.js`: Excel export for area performance
- `areaTrendExportController.js`: CSV export for area trends
- `reportController.js`: Report listing and downloads

---

## 📧 **NOTIFICATIONS**

### Routes (`/api/notifications`)
- `GET /api/notifications` - Get all notifications for logged-in user
- `POST /api/notifications` - Admin: Create notification
- `PUT /api/notifications/:id/read` - Mark notification as read

### Controllers
- `notificationController.js`: Notification CRUD operations

### Services
- `notificationService.js`: sendNotification, sendNotificationToRole

### Real-time
- Socket.io integration in `index.js` for real-time notifications
- User registration via `socket.on('register')`

---

## 🎓 **ADMISSIONS**

### Routes (`/api/admissions`)
- `POST /api/admissions/apply` - Public: Submit admission application
- `GET /api/admissions/applications` - Admin: List all applications
- `PATCH /api/admissions/:id/status` - Update admission status

### Controllers
- `admissionController.js`: createApplication
- `admissionAdminController.js`: getAllApplications
- `admissionStatusController.js`: updateAdmissionStatus

---

## 📝 **ACTIVITY LOGGING**

### Routes (`/api/activity`)
- `GET /api/activity` - Get activity logs (admin only)

### Controllers
- `activityController.js`: createActivity, getLogs
- Used throughout the system for audit trails

---

## 🔧 **UTILITIES**

### Cache (`src/utils/cache.js`)
- Node-cache instance with 10-minute TTL
- Used for caching frequently accessed data

### Mailer (`src/utils/mailer.js`)
- Nodemailer with Ethereal email (for testing)
- `sendPayrollEmail`: Send payroll emails with PDF attachments

### Overdue Checker (`src/utils/overdueChecker.js`)
- `runOverdueCheck`: Automatically marks fee challans as overdue
- Scheduled via cron job (daily at 02:00)

### PDF Generator (`src/utils/pdfGenerator.js`)
- `generatePayrollPDF`: Generate payroll PDF slips

### Report Scheduler (`src/utils/reportScheduler.js`)
- `generateMonthlyRevenueReport`: Generate monthly revenue CSV reports
- Scheduled via cron (1st of every month at 01:00)

---

## ⏰ **SCHEDULED JOBS**

### Monthly Reports (`src/jobs/monthlyReports.js`)
- Generates monthly revenue CSV reports
- Scheduled: 1st of every month at 01:00
- Exports to `backend/exports/reports/`

### Overdue Fee Checker (in `index.js`)
- Checks and marks overdue fee challans
- Scheduled: Daily at 02:00 (configurable via `OVERDUE_CRON` env var)

---

## 🗄️ **DATABASE SCHEMA (Prisma)**

### Models (21 total)
1. **User** - Base user model (email, password, role, name)
2. **StudentProfile** - Student-specific data (enrollmentNo, program, semester, area)
3. **TeacherProfile** - Teacher-specific data (employeeNo, department)
4. **Course** - Course information (code, title, creditHours)
5. **StudentCourse** - Enrollment junction table
6. **Attendance** - Student attendance records
7. **TeacherAttendance** - Teacher attendance records
8. **Announcement** - System announcements
9. **Result** - Student results/grades
10. **ActivityLog** - System activity audit trail
11. **Quiz** - Quiz/assessment definitions
12. **Question** - Quiz questions
13. **QuizSubmission** - Student quiz submissions
14. **FeeChallan** - Fee challan/fee bills
15. **Payment** - Payment records
16. **FeeStructure** - Fee structure templates
17. **Expense** - Expense records
18. **Payroll** - Staff payroll records
19. **Notification** - User notifications
20. **Timetable** - Class schedule/timetable
21. **FeeReminderLog** - Fee reminder tracking
22. **AdmissionApplication** - Admission applications

---

## 🌐 **API ROUTES SUMMARY**

### Base Routes (from `index.js`)
- `/api/auth` - Authentication
- `/api/users` - User management
- `/api/student` - Student endpoints
- `/api/teacher` - Teacher endpoints
- `/api/admin` - Admin endpoints
- `/api/course` - Course management
- `/api/enrollment` - Enrollment management
- `/api/attendance` - Student attendance
- `/api/teacher-attendance` - Teacher attendance
- `/api/admin/attendance` - Admin attendance summary
- `/api/student-attendance` - Student attendance summaries
- `/api/announcements` - Announcements
- `/api/results` - Results/grades
- `/api/quiz` - Quiz/assessment
- `/api/feeChallan` - Fee challans
- `/api/feeStructure` - Fee structures
- `/api/expense` - Expenses
- `/api/payroll` - Payroll
- `/api/payroll/analytics` - Payroll analytics
- `/api/notifications` - Notifications
- `/api/timetable` - Timetable
- `/api/analytics` - Analytics
- `/api/reports` - Reports
- `/api/dashboard` - Dashboards
- `/api/feeRecovery` - Fee recovery
- `/api/studentDashboard` - Student dashboard
- `/api/teacher-analytics` - Teacher analytics
- `/api/studentAnalytics` - Student analytics
- `/api/analytics/subjects` - Subject analytics
- `/api/admissions` - Admissions
- `/api/activity` - Activity logs

### Static Routes
- `/uploads` - File uploads (static)
- `/assets` - Static assets (logos, etc.)

---

## 🔒 **SECURITY FEATURES**

1. **JWT Authentication**: All protected routes require valid JWT token
2. **Role-Based Access Control**: Admin, Teacher, Student roles
3. **Password Hashing**: bcryptjs with salt rounds (10)
4. **Activity Logging**: Audit trail for important actions
5. **File Upload Validation**: Multer with file type restrictions (jpg, png, pdf)

---

## 📦 **DEPENDENCIES**

### Core
- express: ^4.18.2
- @prisma/client: ^5.0.0
- jsonwebtoken: ^9.0.0
- bcryptjs: ^2.4.3

### Utilities
- cors: ^2.8.5
- dotenv: ^16.0.0
- multer: (file uploads)
- node-cache: ^5.1.2
- node-cron: ^4.2.1
- nodemailer: ^7.0.10
- pdfkit: ^0.17.2
- socket.io: ^4.8.1
- exceljs: ^4.4.0
- json2csv: ^6.0.0-alpha.2

---

## ⚙️ **CONFIGURATION**

### Environment Variables Needed
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT token signing
- `PORT` - Server port (default: 4000)
- `OVERDUE_CRON` - Cron expression for overdue checker (default: '0 2 * * *')

---

## 🚀 **STARTING THE SERVER**

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start

# Prisma commands
npm run prisma:migrate  # Run migrations
npm run prisma:generate # Generate Prisma client
```

---

## 📊 **STATISTICS**

- **Total Routes**: 141+ endpoints
- **Controllers**: 40 files
- **Route Files**: 31 files
- **Database Models**: 22 models
- **Middleware**: 2 files (auth, upload)
- **Services**: 1 file (notifications)
- **Utilities**: 5 files
- **Scheduled Jobs**: 2 (monthly reports, overdue checker)

---

## 🔍 **NOTES & OBSERVATIONS**

1. **Activity Logging**: Most important actions (course creation, enrollment, attendance marking) are logged
2. **Real-time Features**: Socket.io is configured for real-time notifications
3. **File Handling**: Multer middleware for file uploads, PDF generation for challans and payroll
4. **Automated Tasks**: Monthly revenue reports and overdue fee checking
5. **Comprehensive Analytics**: Multiple analytics endpoints for various metrics
6. **Role Separation**: Clear separation between Admin, Teacher, and Student functionalities
7. **Audit Trail**: Activity logs track important system changes
8. **Export Functionality**: CSV and Excel exports for reports and analytics

---

## ✅ **ALL MODULES VERIFIED**

✓ Authentication & Authorization
✓ User Management
✓ Student Module
✓ Teacher Module
✓ Admin Module
✓ Course Management
✓ Enrollment
✓ Attendance (Student & Teacher)
✓ Announcements
✓ Results
✓ Quizzes
✓ Fee Management
✓ Financial Management (Expenses & Payroll)
✓ Timetable
✓ Analytics & Reports
✓ Notifications
✓ Admissions
✓ Activity Logging

---

**Last Updated**: Generated from complete codebase analysis
**Version**: 1.0.0
