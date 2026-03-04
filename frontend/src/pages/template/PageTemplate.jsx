// Template for creating new pages
// Copy this file and modify as needed

import { useState, useEffect } from 'react'
// import { yourAPI } from '../../services/api'
import { toast } from 'react-toastify'

const PageTemplate = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // const res = await yourAPI.getAll()
      // setData(res.data)
      setData([])
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Page Title</h1>
        <p className="text-gray-600 mt-1">Page description</p>
      </div>

      <div className="card">
        {/* Your content here */}
        <p>Page content goes here</p>
      </div>
    </div>
  )
}

export default PageTemplate
