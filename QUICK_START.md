# ⚡ Quick Start Guide - Run Everything

## 📋 Pre-requisites Checklist

- [ ] Node.js installed (v16+)
- [ ] PostgreSQL installed and running
- [ ] Database created (or create one named `lms_db`)

---

## 🚀 Step-by-Step Instructions

### STEP 1: Setup Backend (Terminal 1)

```bash
# 1. Navigate to backend
cd backend

# 2. Install dependencies
npm install

# 3. Create .env file (see below for contents)

# 4. Setup database
npx prisma generate
npx prisma migrate dev

# 5. Start backend server
npm run dev
```

**✅ You should see:** `Server running on port 4000`

---

### STEP 2: Setup Frontend (Terminal 2 - NEW WINDOW)

```bash
# 1. Navigate to frontend (from project root)
cd frontend

# 2. Install dependencies
npm install

# 3. Create .env file (see below for contents)

# 4. Start frontend server
npm run dev
```

**✅ You should see:** `Local: http://localhost:3000/`

---

### STEP 3: Create Environment Files

#### Backend `.env` (in `backend/` folder):

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/lms_db
JWT_SECRET=my-super-secret-jwt-key-change-this-in-production-min-32-chars
PORT=4000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

**Replace:**
- `postgres` with your PostgreSQL username
- `your_password` with your PostgreSQL password
- `lms_db` with your database name

#### Frontend `.env` (in `frontend/` folder):

```env
VITE_API_URL=http://localhost:4000/api
```

---

### STEP 4: Access Application

1. **Open browser:** http://localhost:3000

2. **Register first user:**
   - Click "Register here"
   - Fill form (choose Admin role)
   - Create account

3. **Login:**
   - Use your credentials
   - You'll be redirected to your dashboard

---

## 🎯 Testing Checklist

After both servers are running:

- [ ] Backend health check: http://localhost:4000/health
- [ ] Frontend loads: http://localhost:3000
- [ ] Can register new user
- [ ] Can login
- [ ] Dashboard loads
- [ ] Navigation works
- [ ] No console errors

---

## 🛠️ Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running
- Verify `.env` file exists and DATABASE_URL is correct
- Check port 4000 is not in use

**Frontend won't start?**
- Check Node.js version (need v16+)
- Delete `node_modules` and `package-lock.json`, then `npm install` again
- Check port 3000 is not in use

**Can't connect to backend?**
- Verify backend is running
- Check `VITE_API_URL` in frontend `.env`
- Check browser console for errors

---

## 📝 Notes

- Keep **both terminals open** - one for backend, one for frontend
- Backend must be running before frontend can work
- First time setup: Run database migrations before starting backend

---

**That's it! You're ready to go! 🎉**
