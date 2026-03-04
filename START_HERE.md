# 🎯 START HERE - Complete LMS Setup

## ⚡ Fastest Way to Get Running

### 1️⃣ Setup Backend (5 minutes)

```bash
cd backend

# Install packages
npm install

# Create .env file with this content:
# DATABASE_URL=postgresql://postgres:password@localhost:5432/lms_db
# JWT_SECRET=your-secret-key-minimum-32-characters-long
# PORT=4000
# FRONTEND_URL=http://localhost:3000

# Setup database
npx prisma generate
npx prisma migrate dev

# Start server
npm run dev
```

### 2️⃣ Setup Frontend (3 minutes)

**Open NEW terminal:**

```bash
cd frontend

# Install packages
npm install

# Create .env file with this content:
# VITE_API_URL=http://localhost:4000/api

# Start server
npm run dev
```

### 3️⃣ Open Browser

Go to: **http://localhost:3000**

Register → Login → Explore! 🎉

---

## 📚 Detailed Guides

- **Full setup:** See `SETUP_AND_RUN.md`
- **Quick reference:** See `QUICK_START.md`
- **Frontend docs:** See `frontend/README.md`

---

## ✅ Verification

**Backend running?** → http://localhost:4000/health
**Frontend running?** → http://localhost:3000

Both should work! ✅
