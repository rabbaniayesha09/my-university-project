import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
}

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
}

// Student API
export const studentAPI = {
  getProfile: () => api.get('/student/profile'),
  getAttendance: () => api.get('/student/attendance'),
  getFees: () => api.get('/student/fees'),
}

// Teacher API
export const teacherAPI = {
  getProfile: () => api.get('/teacher/profile'),
  getSchedule: () => api.get('/teacher/schedule'),
  getStudents: () => api.get('/teacher/students'),
}

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/user/${id}`),
  createUser: (data) => api.post('/admin/create-user', data),
}

// Courses API
export const coursesAPI = {
  getAll: () => api.get('/course'),
  create: (data) => api.post('/course', data),
  getById: (id) => api.get(`/course/${id}`),
}

// Enrollment API
export const enrollmentAPI = {
  create: (data) => api.post('/enrollment', data),
  getByStudent: (studentId) => api.get(`/enrollment/student/${studentId}`),
}

// Attendance API
export const attendanceAPI = {
  mark: (data) => api.post('/attendance/mark', data),
  getMyAttendance: () => api.get('/attendance/my'),
  getStudentAttendance: (id) => api.get(`/attendance/student/${id}`),
  getAll: () => api.get('/attendance/all'),
  getSummary: () => api.get('/attendance/summary'),
}

// Teacher Attendance API
export const teacherAttendanceAPI = {
  mark: (data) => api.post('/teacher-attendance/mark', data),
  getMyAttendance: () => api.get('/teacher-attendance/my'),
  getAll: () => api.get('/teacher-attendance/all'),
  getSummary: () => api.get('/teacher-attendance/summary'),
}

// Results API
export const resultsAPI = {
  getAll: () => api.get('/results'),
  getMyResults: () => api.get('/results/my'),
  create: (data) => api.post('/results', data),
  update: (id, data) => api.put(`/results/${id}`, data),
  delete: (id) => api.delete(`/results/${id}`),
  getByCourse: (courseId) => api.get(`/results/course/${courseId}`),
  generatePDF: (studentId) => api.get(`/results/pdf/${studentId}`, { responseType: 'blob' }),
}

// Quiz API
export const quizAPI = {
  create: (data) => api.post('/quiz', data),
  addQuestions: (quizId, questions) => api.post(`/quiz/${quizId}/questions`, { questions }),
  getDetails: (quizId) => api.get(`/quiz/${quizId}/details`),
  submit: (quizId, data) => api.post(`/quiz/${quizId}/submit`, data),
  gradeSubmission: (submissionId, data) => api.post(`/quiz/submission/${submissionId}/grade`, data),
  getAnalytics: (quizId) => api.get(`/quiz/${quizId}/analytics`),
  extendDueDate: (quizId, dueDate) => api.put(`/quiz/${quizId}/extend`, { dueDate }),
}

// Fee Challan API
export const feeChallanAPI = {
  create: (data) => api.post('/feeChallan/create', data),
  getByStudent: (studentId) => api.get(`/feeChallan/student/${studentId}`),
  markAsPaid: (challanId, data) => api.put(`/feeChallan/${challanId}/pay`, data),
  generatePDF: (challanId) => api.get(`/feeChallan/${challanId}/pdf`, { responseType: 'blob' }),
  uploadProof: (challanId, file) => {
    const formData = new FormData()
    formData.append('paymentProof', file)
    return api.put(`/feeChallan/${challanId}/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  verifyPayment: (challanId, data) => api.put(`/feeChallan/${challanId}/verify`, data),
}

// Fee Structure API
export const feeStructureAPI = {
  getAll: () => api.get('/feeStructure/fee-structures'),
  create: (data) => api.post('/feeStructure/fee-structure', data),
  update: (id, data) => api.put(`/feeStructure/fee-structure/${id}`, data),
}

// Expenses API
export const expensesAPI = {
  getAll: () => api.get('/expense'),
  getById: (id) => api.get(`/expense/${id}`),
  create: (data) => api.post('/expense', data),
  update: (id, data) => api.put(`/expense/${id}`, data),
  delete: (id) => api.delete(`/expense/${id}`),
}

// Payroll API
export const payrollAPI = {
  getAll: () => api.get('/payroll'),
  getById: (id) => api.get(`/payroll/${id}`),
  create: (data) => api.post('/payroll', data),
  update: (id, data) => api.put(`/payroll/${id}`, data),
  delete: (id) => api.delete(`/payroll/${id}`),
  markAsPaid: (id) => api.patch(`/payroll/${id}/pay`),
  markAllAsPaid: (data) => api.patch('/payroll/bulk-pay', data),
  getSummary: () => api.get('/payroll/summary'),
  getAnalytics: () => api.get('/payroll/analytics'),
  filter: (params) => api.get('/payroll/filter', { params }),
  export: () => api.get('/payroll/export', { responseType: 'blob' }),
}

// Timetable API
export const timetableAPI = {
  getAll: () => api.get('/timetable'),
  create: (data) => api.post('/timetable', data),
  update: (id, data) => api.put(`/timetable/${id}`, data),
  delete: (id) => api.delete(`/timetable/${id}`),
  getByTeacher: (teacherId) => api.get(`/timetable/teacher/${teacherId}`),
  getByStudent: (studentId) => api.get(`/timetable/student/${studentId}`),
  getCalendar: (params) => api.get('/timetable/calendar', { params }),
  getTeacherGrid: (params) => api.get('/timetable/teacher-grid', { params }),
}

// Announcements API
export const announcementsAPI = {
  getAll: () => api.get('/announcements'),
  create: (data) => api.post('/announcements', data),
  update: (id, data) => api.post(`/announcements/${id}`, data),
  delete: (id) => api.delete(`/announcements/${id}`),
}

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  create: (data) => api.post('/notifications', data),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
}

// Analytics API
export const analyticsAPI = {
  getPaymentsSummary: () => api.get('/analytics/payments/summary'),
  getMonthlyRevenue: () => api.get('/analytics/payments/monthly'),
  getTopDebtors: () => api.get('/analytics/payments/top-debtors'),
  getAgingReport: () => api.get('/analytics/payments/aging'),
  getMonthlyOverview: () => api.get('/analytics/monthly/overview'),
  getAdmissionFunnel: () => api.get('/analytics/admissions/funnel'),
  getAreaAnalytics: () => api.get('/analytics/demographics/areas'),
  getAreaTrends: () => api.get('/analytics/areas/trend'),
  getAreaPerformance: () => api.get('/analytics/areas/performance'),
  getExecutiveDashboard: () => api.get('/analytics/executive-dashboard'),
}

// Dashboard API
export const dashboardAPI = {
  getAdmin: () => api.get('/dashboard/admin'),
  getTeacher: () => api.get('/dashboard/teacher'),
  getStudent: () => api.get('/dashboard/student'),
  getFinanceSummary: () => api.get('/dashboard/finance/summary'),
  getFinanceGraph: () => api.get('/dashboard/finance/graph'),
  getFinanceDetails: () => api.get('/dashboard/finance/details'),
  getKPIs: () => api.get('/dashboard/admin/kpis'),
}

// Reports API
export const reportsAPI = {
  list: () => api.get('/reports'),
  download: (name) => api.get(`/reports/download/${name}`, { responseType: 'blob' }),
}

// Admissions API
export const admissionsAPI = {
  apply: (data) => api.post('/admissions/apply', data),
  getAll: () => api.get('/admissions/applications'),
  updateStatus: (id, status) => api.patch(`/admissions/${id}/status`, { status }),
}

// Activity Logs API
export const activityLogsAPI = {
  getAll: () => api.get('/activity'),
}

// Fee Recovery API
export const feeRecoveryAPI = {
  getPending: () => api.get('/feeRecovery/pending'),
  sendReminder: (data) => api.post('/feeRecovery/send-reminder', data),
  getSummary: () => api.get('/feeRecovery/summary'),
  getReminderLogs: () => api.get('/feeRecovery/reminder/logs'),
}

// Student Dashboard API
export const studentDashboardAPI = {
  getDashboard: () => api.get('/studentDashboard'),
}

// Subject Analytics API
export const subjectAnalyticsAPI = {
  getTrends: () => api.get('/analytics/subjects/trends'),
}

// Teacher Analytics API
export const teacherAnalyticsAPI = {
  getCostSummary: () => api.get('/teacher-analytics/cost-summary'),
  getPerformance: () => api.get('/teacher-analytics/performance'),
  getROI: () => api.get('/teacher-analytics/roi'),
}

// Student Analytics API
export const studentAnalyticsAPI = {
  getRiskList: () => api.get('/studentAnalytics/risk'),
}
