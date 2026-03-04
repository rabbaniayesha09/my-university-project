# 🎬 How to Run Your LMS - Visual Guide

## 📺 Step-by-Step Video Instructions (Text Version)

---

## 🎯 STEP 1: Backend Setup

### Open Terminal 1 (Command Prompt/PowerShell/Git Bash)

```bash
# Navigate to backend folder
cd "D:\LMS backend\backend"

# Install all packages
npm install

# Wait for installation to complete... ✅
```

### Create Backend Environment File

1. In the `backend` folder, create a file named `.env`
2. Add this content (MODIFY the database credentials):

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/lms_db
JWT_SECRET=my-super-secret-jwt-key-please-change-this-in-production-minimum-32-characters-long
PORT=4000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
OVERDUE_CRON=0 2 * * *
```

**🔧 Modify these values:**
- `postgres` → Your PostgreSQL username
- `your_password` → Your PostgreSQL password  
- `lms_db` → Your database name (create it if it doesn't exist)

### Setup Database

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (This will ask for a migration name - just press Enter)
```

### Start Backend Server

```bash
npm run dev
```

**✅ Success!** You should see:
```
Server running on port 4000
⚡ User connected: [some-id]
```

**🎉 Keep this terminal open!** Backend is now running.

---

## 🎯 STEP 2: Frontend Setup

### Open Terminal 2 (NEW Terminal Window)

**⚠️ Important:** Open a NEW terminal window (don't close Terminal 1)

```bash
# Navigate to frontend folder
cd "D:\LMS backend\frontend"

# Install all packages
npm install

# Wait for installation to complete... ✅
```

### Create Frontend Environment File

1. In the `frontend` folder, create a file named `.env`
2. Add this content:

```env
VITE_API_URL=http://localhost:4000/api
```

### Start Frontend Server

```bash
npm run dev
```

**✅ Success!** You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**🎉 Keep this terminal open too!** Frontend is now running.

---

## 🎯 STEP 3: Access Your Application

### Open Your Web Browser

1. Go to: **http://localhost:3000**

2. You should see the **Login Page** 🎉

### Create Your First Account

1. Click **"Register here"** link (bottom of login page)

2. Fill in the registration form:
   - **Name:** Your full name
   - **Email:** Your email address
   - **Password:** Create a password (minimum 6 characters)
   - **Role:** Select **"Admin"** for full access

3. Click **"Create Account"**

4. You'll be redirected to the login page

### Login

1. Enter your **email** and **password**

2. Click **"Sign In"**

3. **🎉 Success!** You'll be redirected to your dashboard!

---

## ✅ Verification Checklist

After everything is running:

- [ ] Backend terminal shows: "Server running on port 4000"
- [ ] Frontend terminal shows: "Local: http://localhost:3000/"
- [ ] Browser opens to http://localhost:3000
- [ ] Can see login page
- [ ] Can register new user
- [ ] Can login successfully
- [ ] Dashboard loads after login
- [ ] Sidebar navigation works
- [ ] No errors in browser console (F12)

---

## 🎨 What You'll See

### After Login (Admin Dashboard):

- **Top Navigation Bar:** 
  - Menu button (hamburger icon)
  - LMS Portal title
  - Notifications bell
  - Your name and logout button

- **Left Sidebar:**
  - Dashboard
  - Users
  - Courses
  - Enrollments
  - Attendance
  - Results
  - Quizzes
  - Fees
  - Expenses
  - Payroll
  - Timetable
  - Announcements
  - Admissions
  - Analytics
  - Reports
  - Activity Logs

- **Main Content Area:**
  - Dashboard with stats cards
  - Charts and graphs
  - Data tables
  - Forms and buttons

---

## 🛠️ Common Issues & Solutions

### ❌ "Cannot find module" error

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json  # Linux/Mac
# OR
rmdir /s node_modules && del package-lock.json  # Windows

npm install
```

### ❌ "Port 4000 already in use"

**Solution:**
1. Find what's using port 4000:
   ```bash
   # Windows
   netstat -ano | findstr :4000
   
   # Kill the process or change PORT in backend/.env
   ```

### ❌ "Database connection failed"

**Solution:**
1. Check PostgreSQL is running
2. Verify DATABASE_URL in backend/.env
3. Test connection: `psql -U postgres -d lms_db`

### ❌ "Frontend can't connect to backend"

**Solution:**
1. Check backend is running (Terminal 1)
2. Verify VITE_API_URL in frontend/.env
3. Check browser console (F12) for specific error
4. Verify CORS settings in backend

### ❌ "Page shows loading forever"

**Solution:**
1. Open browser console (F12)
2. Check Network tab for failed requests
3. Verify backend is running
4. Check API endpoint URL is correct

---

## 📊 Current Status

### ✅ Working Features:
- User Authentication (Login/Register)
- Role-based Dashboard Access
- Navigation System
- Admin Dashboard with Stats
- Users Management (Create/Delete)
- Courses Management (Create)
- Public Admission Form
- Real-time Notifications (Socket.io)
- API Integration

### 🚧 Coming Soon:
- Remaining pages are placeholders
- Each page shows "Coming Soon" message
- Follow the same pattern to implement

---

## 🎓 Next Steps

1. **Explore the application:**
   - Click through different pages
   - Test navigation
   - Check what works

2. **Create test data:**
   - Create users
   - Create courses
   - Enroll students

3. **Implement remaining pages:**
   - Follow the pattern in `frontend/PAGE_TEMPLATES.md`
   - Use existing pages (Users, Courses) as examples
   - All APIs are ready in `frontend/src/services/api.js`

---

## 📞 Quick Commands Reference

### Start Everything:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### Stop Everything:

Press `Ctrl + C` in each terminal

---

## 🎉 You're All Set!

Your LMS is now running! 

- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:3000
- **Health Check:** http://localhost:4000/health

**Happy Coding! 🚀**
