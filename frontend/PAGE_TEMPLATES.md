# Page Templates - Quick Reference

All remaining pages should follow this structure. Here are templates for each:

## Admin Pages

All admin pages should be in `frontend/src/pages/admin/`

### Pattern:
1. Import necessary APIs from `../../services/api`
2. Use useState for data and loading states
3. Use useEffect to load data on mount
4. Show loading state
5. Display data in cards/tables
6. Include create/edit/delete functionality where applicable

## Quick Page Generator

For each page, use this pattern:

```jsx
import { useState, useEffect } from 'react'
import { [module]API } from '../../services/api'
import { toast } from 'react-toastify'

const [Module]Page = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const res = await [module]API.getAll()
      setData(res.data)
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">[Page Title]</h1>
      {/* Content */}
    </div>
  )
}

export default [Module]Page
```

## Remaining Pages to Create

### Admin:
- Enrollments.jsx
- Attendance.jsx
- Results.jsx
- Quizzes.jsx
- Fees.jsx
- Expenses.jsx
- Payroll.jsx
- Timetable.jsx
- Announcements.jsx
- Admissions.jsx
- Analytics.jsx
- Reports.jsx
- ActivityLogs.jsx

### Teacher:
- Dashboard.jsx
- Students.jsx
- Attendance.jsx
- Results.jsx
- Quizzes.jsx
- Timetable.jsx
- Analytics.jsx

### Student:
- Dashboard.jsx
- Courses.jsx
- Attendance.jsx
- Results.jsx
- Quizzes.jsx
- Fees.jsx
- Timetable.jsx

### Public:
- Admission.jsx
