import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminCourses from './pages/admin/Courses'
import AdminEnrollments from './pages/admin/Enrollments'
import AdminAttendance from './pages/admin/Attendance'
import AdminResults from './pages/admin/Results'
import AdminQuizzes from './pages/admin/Quizzes'
import AdminFees from './pages/admin/Fees'
import AdminExpenses from './pages/admin/Expenses'
import AdminPayroll from './pages/admin/Payroll'
import AdminTimetable from './pages/admin/Timetable'
import AdminAnalytics from './pages/admin/Analytics'
import AdminReports from './pages/admin/Reports'
import AdminAnnouncements from './pages/admin/Announcements'
import AdminAdmissions from './pages/admin/Admissions'
import AdminActivityLogs from './pages/admin/ActivityLogs'

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard'
import TeacherStudents from './pages/teacher/Students'
import TeacherAttendance from './pages/teacher/Attendance'
import TeacherResults from './pages/teacher/Results'
import TeacherQuizzes from './pages/teacher/Quizzes'
import TeacherTimetable from './pages/teacher/Timetable'
import TeacherAnalytics from './pages/teacher/Analytics'

// Student Pages
import StudentDashboard from './pages/student/Dashboard'
import StudentCourses from './pages/student/Courses'
import StudentAttendance from './pages/student/Attendance'
import StudentResults from './pages/student/Results'
import StudentQuizzes from './pages/student/Quizzes'
import StudentFees from './pages/student/Fees'
import StudentTimetable from './pages/student/Timetable'

// Public Pages
import PublicAdmission from './pages/public/Admission'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admissions/apply" element={<PublicAdmission />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute role="admin" />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="enrollments" element={<AdminEnrollments />} />
              <Route path="attendance" element={<AdminAttendance />} />
              <Route path="results" element={<AdminResults />} />
              <Route path="quizzes" element={<AdminQuizzes />} />
              <Route path="fees" element={<AdminFees />} />
              <Route path="expenses" element={<AdminExpenses />} />
              <Route path="payroll" element={<AdminPayroll />} />
              <Route path="timetable" element={<AdminTimetable />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="announcements" element={<AdminAnnouncements />} />
              <Route path="admissions" element={<AdminAdmissions />} />
              <Route path="activity-logs" element={<AdminActivityLogs />} />
            </Route>
            
            {/* Teacher Routes */}
            <Route path="/teacher" element={<ProtectedRoute role="teacher" />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="students" element={<TeacherStudents />} />
              <Route path="attendance" element={<TeacherAttendance />} />
              <Route path="results" element={<TeacherResults />} />
              <Route path="quizzes" element={<TeacherQuizzes />} />
              <Route path="timetable" element={<TeacherTimetable />} />
              <Route path="analytics" element={<TeacherAnalytics />} />
            </Route>
            
            {/* Student Routes */}
            <Route path="/student" element={<ProtectedRoute role="student" />}>
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<StudentCourses />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="results" element={<StudentResults />} />
              <Route path="quizzes" element={<StudentQuizzes />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="timetable" element={<StudentTimetable />} />
            </Route>
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          
          <ToastContainer 
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
