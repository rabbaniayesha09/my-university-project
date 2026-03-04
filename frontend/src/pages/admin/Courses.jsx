import { useState, useEffect } from 'react'
import { coursesAPI } from '../../services/api'
import { toast } from 'react-toastify'
import { FaPlus, FaBook } from 'react-icons/fa'

const AdminCourses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    creditHours: '',
    teacherId: null,
  })

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const res = await coursesAPI.getAll()
      setCourses(res.data.courses || [])
    } catch (error) {
      toast.error('Failed to load courses')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await coursesAPI.create(formData)
      toast.success('Course created successfully')
      setShowModal(false)
      setFormData({ code: '', title: '', creditHours: '', teacherId: null })
      loadCourses()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create course')
    }
  }

  if (loading) return <div className="text-center py-12">Loading courses...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Courses</h1>
          <p className="text-gray-600 mt-1">Manage all courses</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center">
          <FaPlus className="mr-2" />
          Add Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="card">
            <div className="flex items-center mb-4">
              <FaBook className="text-primary-600 text-2xl mr-3" />
              <div>
                <h3 className="font-semibold text-lg">{course.code}</h3>
                <p className="text-gray-600">{course.title}</p>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              Credit Hours: {course.creditHours}
            </div>
            {course.teacher && (
              <div className="text-sm text-gray-500 mt-2">
                Teacher: {course.teacher.user?.name || 'Not assigned'}
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Create Course</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Course Code</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Course Title</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Credit Hours</label>
                <input
                  type="number"
                  required
                  className="input-field"
                  value={formData.creditHours}
                  onChange={(e) => setFormData({ ...formData, creditHours: e.target.value })}
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 btn-primary">Create</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCourses
