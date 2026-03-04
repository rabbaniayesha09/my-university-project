# LMS Backend Starter

## Setup (local)

1. Copy `.env.example` to `.env` and fill `DATABASE_URL` and `JWT_SECRET`.
2. Install dependencies:
   npm install
3. Generate Prisma client and run migration:
   npx prisma generate
   npx prisma migrate dev --name init
4. Run server:
   npm run dev

## Endpoints
- GET /                --> health check
- POST /api/auth/register  --> { name, email, password, role }
- POST /api/auth/login     --> { email, password }
- GET /api/users (admin only)
- POST /api/users (admin only) --> create user

Use Authorization header: Bearer <token>
