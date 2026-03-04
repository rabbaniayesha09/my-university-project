# 🚀 Complete Setup and Run Guide

## Prerequisites

Make sure you have installed:
- Node.js (v16 or higher)
- npm or yarn
- PostgreSQL database

---

## Step 1: Backend Setup

### 1.1 Navigate to Backend Directory
```bash
cd backend
```

### 1.2 Install Dependencies
```bash
npm install
```

### 1.3 Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/lms_db
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
PORT=4000
FRONTEND_URL=http://localhost:3000
OVERDUE_CRON=0 2 * * *
NODE_ENV=development
```

**Important:** 
- Replace `username`, `password`, and `lms_db` with your PostgreSQL credentials
- Generate a strong JWT_SECRET (minimum 32 characters)
- You can generate a secret using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### 1.4 Setup Database

```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed database with initial data
npx prisma db seed
```

### 1.5 Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# OR Production mode
npm start
```

**✅ Backend should be running on:** `http://localhost:4000`

You should see: `Server running on port 4000`

---

## Step 2: Frontend Setup

### 2.1 Navigate to Frontend Directory

Open a **NEW terminal window** (keep backend running):

```bash
cd frontend
```

### 2.2 Install Dependencies

```bash
npm install
```

This will install all required packages including:
- React
- React Router
- Axios
- Socket.io-client
- Tailwind CSS
- And all other dependencies

### 2.3 Configure Environment Variables

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:4000/api
```

### 2.4 Start Frontend Development Server

```bash
npm run dev
```

**✅ Frontend should be running on:** `http://localhost:3000`

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

---

## Step 3: Access the Application

### 3.1 Open Browser

Navigate to: **http://localhost:3000**

### 3.2 Test Authentication

1. **Register a new account:**
   - Click "Register here" or go to `/register`
   - Fill in the form (Name, Email, Password, Role)
   - Click "Create Account"
   - You'll be redirected to login

2. **Login:**
   - Enter your email and password
   - Click "Sign In"
   - You'll be redirected based on your role:
     - **Admin** → `/admin`
     - **Teacher** → `/teacher`
     - **Student** → `/student`

### 3.3 Test Navigation

- Use the sidebar to navigate between pages
- Check that role-based menus work correctly
- Verify protected routes redirect properly

---

## Step 4: Verify Everything Works

### 4.1 Backend Health Check

Open in browser: `http://localhost:4000/health`

Should return:
```json
{
  "status": "ok",
  "timestamp": "...",
  "uptime": ...
}
```

### 4.2 Frontend Connection

1. Open browser console (F12)
2. Login to the app
3. Check for any console errors
4. Verify API calls are being made (Network tab)

### 4.3 Test Key Features

**As Admin:**
- ✅ Dashboard loads with stats
- ✅ Users page shows user list
- ✅ Can create new users
- ✅ Can create courses
- ✅ Navigation works

**As Teacher/Student:**
- ✅ Dashboard loads
- ✅ Can view profile
- ✅ Navigation works

---

## Troubleshooting

### Backend Issues

**Problem: Database connection error**
```
Solution: 
1. Check PostgreSQL is running
2. Verify DATABASE_URL in .env is correct
3. Check database exists: createdb lms_db (if needed)
```

**Problem: Port 4000 already in use**
```
Solution:
1. Change PORT in .env to another port (e.g., 4001)
2. Update frontend .env: VITE_API_URL=http://localhost:4001/api
```

**Problem: JWT_SECRET not set**
```
Solution:
1. Create .env file in backend directory
2. Add JWT_SECRET with minimum 32 characters
3. Restart server
```

### Frontend Issues

**Problem: Cannot connect to backend**
```
Solution:
1. Ensure backend is running on port 4000
2. Check VITE_API_URL in frontend/.env
3. Check CORS settings in backend (should allow localhost:3000)
4. Check browser console for specific errors
```

**Problem: npm install fails**
```
Solution:
1. Delete node_modules and package-lock.json
2. Clear npm cache: npm cache clean --force
3. Try again: npm install
```

**Problem: Page shows "Loading..." forever**
```
Solution:
1. Check backend is running
2. Check API endpoint in Network tab
3. Verify authentication token is being sent
4. Check backend logs for errors
```

### Common Errors

**CORS Error:**
- Backend CORS is configured to allow all origins in development
- If issues persist, check `backend/src/index.js` CORS configuration

**401 Unauthorized:**
- Token expired or invalid
- Logout and login again
- Check JWT_SECRET matches in backend

**404 Not Found:**
- Route doesn't exist in backend
- Check API endpoint URL
- Verify backend route is registered in `backend/src/index.js`

---

## Quick Commands Reference

### Backend
```bash
cd backend
npm install              # Install dependencies
npm run dev              # Start development server
npm start                # Start production server
npm run prisma:generate  # Generate Prisma client
npx prisma migrate dev   # Run migrations
```

### Frontend
```bash
cd frontend
npm install              # Install dependencies
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
```

---

## Development Workflow

### Recommended Setup:

1. **Terminal 1:** Backend server
   ```bash
   cd backend
   npm run dev
   ```

2. **Terminal 2:** Frontend server
   ```bash
   cd frontend
   npm run dev
   ```

3. **Browser:** http://localhost:3000

---

## First User Setup

Since this is a fresh installation, you'll need to create your first admin user:

### Option 1: Register as Admin (if backend allows)
- Go to `/register`
- Select "Admin" role (if available)
- Register and login

### Option 2: Create Admin via Database
```bash
cd backend
npx prisma studio
```
- Open User table
- Manually create an admin user
- Or use SQL directly in your database

### Option 3: Use Backend API Directly
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@lms.com",
    "password": "admin123",
    "role": "admin"
  }'
```

---

## ✅ Checklist

Before running, ensure:

- [ ] PostgreSQL database is running
- [ ] Backend `.env` file is created with all required variables
- [ ] Frontend `.env` file is created with API URL
- [ ] Database migrations are run
- [ ] Prisma client is generated
- [ ] Backend server starts without errors
- [ ] Frontend server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Can access http://localhost:4000/health

---

## 🎉 Success Indicators

You'll know everything is working when:

1. ✅ Backend shows: "Server running on port 4000"
2. ✅ Frontend shows: "Local: http://localhost:3000/"
3. ✅ Can login/register without errors
4. ✅ Dashboard loads with data
5. ✅ Navigation between pages works
6. ✅ No console errors in browser
7. ✅ API calls return data (check Network tab)

---

**Need Help?** Check the browser console and backend terminal for error messages!
