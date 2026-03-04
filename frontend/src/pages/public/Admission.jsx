import { useState } from 'react'
import { admissionsAPI } from '../../services/api'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { FaGraduationCap } from 'react-icons/fa'

const PublicAdmission = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    studentName: '',
    fatherName: '',
    phone: '',
    email: '',
    gender: '',
    dateOfBirth: '',
    applyingForClass: '',
    lastSchoolName: '',
    lastClassPassed: '',
    board: '',
    area: '',
    city: '',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await admissionsAPI.apply(formData)
      toast.success('Application submitted successfully!')
      navigate('/login')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit application')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
            <FaGraduationCap className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admission Application</h1>
          <p className="text-gray-600">Apply for admission to our institution</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Student Name *</label>
                <input type="text" required className="input-field" value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Father's Name</label>
                <input type="text" className="input-field" value={formData.fatherName}
                  onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                <input type="tel" required className="input-field" value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input type="email" className="input-field" value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <select className="input-field" value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                <input type="date" className="input-field" value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Applying For Class *</label>
                <input type="text" required className="input-field" value={formData.applyingForClass}
                  onChange={(e) => setFormData({ ...formData, applyingForClass: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last School Name</label>
                <input type="text" className="input-field" value={formData.lastSchoolName}
                  onChange={(e) => setFormData({ ...formData, lastSchoolName: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Class Passed</label>
                <input type="text" className="input-field" value={formData.lastClassPassed}
                  onChange={(e) => setFormData({ ...formData, lastClassPassed: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Board</label>
                <input type="text" className="input-field" value={formData.board}
                  onChange={(e) => setFormData({ ...formData, board: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
                <input type="text" className="input-field" value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input type="text" className="input-field" value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary py-3">
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PublicAdmission
