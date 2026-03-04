import { useEffect, useState } from 'react'
import { dashboardAPI, adminAPI } from '../../services/api'
import { FaUsers, FaGraduationCap, FaChalkboardTeacher, FaMoneyBillWave, FaChartLine } from 'react-icons/fa'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [financeGraph, setFinanceGraph] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dashboardRes, adminRes, financeRes] = await Promise.all([
          dashboardAPI.getAdmin(),
          adminAPI.getDashboard(),
          dashboardAPI.getFinanceGraph(),
        ])

        setStats(adminRes.data?.stats || dashboardRes.data)
        setFinanceGraph(financeRes.data)
      } catch (error) {
        console.error('Error loading dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return <div className="text-center py-12">Loading dashboard...</div>
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: FaUsers,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Students',
      value: stats?.totalStudents || 0,
      icon: FaGraduationCap,
      color: 'bg-green-500',
    },
    {
      title: 'Total Teachers',
      value: stats?.totalTeachers || 0,
      icon: FaChalkboardTeacher,
      color: 'bg-purple-500',
    },
    {
      title: 'Revenue',
      value: `$${stats?.totalRevenue || 0}`,
      icon: FaMoneyBillWave,
      color: 'bg-yellow-500',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your LMS system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="text-white text-2xl" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Finance Graph */}
      {financeGraph && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={financeGraph}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Revenue" />
              <Line type="monotone" dataKey="expenses" stroke="#ef4444" name="Expenses" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
