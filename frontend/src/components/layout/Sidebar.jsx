import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import {
  FaHome,
  FaUsers,
  FaBook,
  FaUserPlus,
  FaCheckCircle,
  FaChartBar,
  FaFileAlt,
  FaMoneyBillWave,
  FaCreditCard,
  FaCalendarAlt,
  FaBell,
  FaSignInAlt,
  FaClipboardList,
  FaQuestionCircle,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaChartLine,
  FaFileDownload,
  FaClipboardCheck,
  FaTimes,
} from 'react-icons/fa'

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth()
  const location = useLocation()

  const adminMenuItems = [
    { path: '/admin', icon: FaHome, label: 'Dashboard' },
    { path: '/admin/users', icon: FaUsers, label: 'Users' },
    { path: '/admin/courses', icon: FaBook, label: 'Courses' },
    { path: '/admin/enrollments', icon: FaUserPlus, label: 'Enrollments' },
    { path: '/admin/attendance', icon: FaCheckCircle, label: 'Attendance' },
    { path: '/admin/results', icon: FaChartBar, label: 'Results' },
    { path: '/admin/quizzes', icon: FaQuestionCircle, label: 'Quizzes' },
    { path: '/admin/fees', icon: FaMoneyBillWave, label: 'Fees' },
    { path: '/admin/expenses', icon: FaCreditCard, label: 'Expenses' },
    { path: '/admin/payroll', icon: FaFileAlt, label: 'Payroll' },
    { path: '/admin/timetable', icon: FaCalendarAlt, label: 'Timetable' },
    { path: '/admin/announcements', icon: FaBell, label: 'Announcements' },
    { path: '/admin/admissions', icon: FaSignInAlt, label: 'Admissions' },
    { path: '/admin/analytics', icon: FaChartLine, label: 'Analytics' },
    { path: '/admin/reports', icon: FaFileDownload, label: 'Reports' },
    { path: '/admin/activity-logs', icon: FaClipboardCheck, label: 'Activity Logs' },
  ]

  const teacherMenuItems = [
    { path: '/teacher', icon: FaHome, label: 'Dashboard' },
    { path: '/teacher/students', icon: FaUserGraduate, label: 'Students' },
    { path: '/teacher/attendance', icon: FaCheckCircle, label: 'Attendance' },
    { path: '/teacher/results', icon: FaChartBar, label: 'Results' },
    { path: '/teacher/quizzes', icon: FaQuestionCircle, label: 'Quizzes' },
    { path: '/teacher/timetable', icon: FaCalendarAlt, label: 'Timetable' },
    { path: '/teacher/analytics', icon: FaChartLine, label: 'Analytics' },
  ]

  const studentMenuItems = [
    { path: '/student', icon: FaHome, label: 'Dashboard' },
    { path: '/student/courses', icon: FaBook, label: 'My Courses' },
    { path: '/student/attendance', icon: FaCheckCircle, label: 'Attendance' },
    { path: '/student/results', icon: FaChartBar, label: 'Results' },
    { path: '/student/quizzes', icon: FaQuestionCircle, label: 'Quizzes' },
    { path: '/student/fees', icon: FaMoneyBillWave, label: 'Fees' },
    { path: '/student/timetable', icon: FaCalendarAlt, label: 'Timetable' },
  ]

  const getMenuItems = () => {
    if (user?.role === 'admin') return adminMenuItems
    if (user?.role === 'teacher') return teacherMenuItems
    if (user?.role === 'student') return studentMenuItems
    return []
  }

  if (!isOpen) return null

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 z-40 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4 lg:hidden">
            <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-md text-gray-400 hover:text-gray-500"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {getMenuItems().map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={onClose}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
