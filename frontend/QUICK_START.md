# 🚀 Quick Start Guide

## Installation

```bash
cd frontend
npm install
```

## Configuration

Create `.env` file:
```env
VITE_API_URL=http://localhost:4000/api
```

## Run

```bash
npm run dev
```

App runs on http://localhost:3000

## What's Implemented

✅ Complete project structure
✅ Authentication system (Login/Register)
✅ Layout with sidebar and navbar
✅ Role-based routing
✅ API service layer (all endpoints)
✅ Admin Dashboard
✅ Admin Users page
✅ Admin Courses page
✅ Public Admission form
✅ Real-time notifications (Socket.io)
✅ Protected routes

## What's Left

All other pages follow the same pattern. See `PAGE_TEMPLATES.md` for guidance.

Each page needs:
1. useState for data
2. useEffect to load data
3. API calls using services/api.js
4. UI components using Tailwind CSS

## Structure

```
pages/
├── admin/          # All admin pages
├── teacher/        # All teacher pages  
├── student/        # All student pages
├── auth/           # Login, Register
└── public/         # Public pages
```

## Next Steps

1. Complete remaining admin pages (see PAGE_TEMPLATES.md)
2. Complete teacher pages
3. Complete student pages
4. Test all functionality
5. Add error boundaries
6. Optimize performance

## API Usage

All APIs are in `src/services/api.js`. Usage example:

```jsx
import { coursesAPI } from '../../services/api'

// Get all courses
const res = await coursesAPI.getAll()

// Create course
await coursesAPI.create(data)
```

That's it! The foundation is complete and ready for expansion.
