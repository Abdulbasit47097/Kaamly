# Kaamly

The Kaamly application helps people with daily routine services. It is a web platform that connects customers with verified skilled workers (plumbers, electricians, carpenters and more) in Kohat, Peshawar and nearby cities.

Final Year Project, BSCS, KUST Institute of Computing, Kohat.
Team: Hazrat Umar, Abdul Basit, Sajid Nawaz. Supervisor: Mr. Adnan.

## Mid-term scope (what works now)

| Module | Status |
|---|---|
| Register / login with roles (customer, worker, admin), JWT, protected routes | ✅ |
| Worker profile create / edit with photo upload, "Pending" / "Approved" badge | ✅ |
| Service categories (admin can add, edit, deactivate) | ✅ |
| Admin approves or suspends workers; only approved workers are public | ✅ |
| Customer search by category, city, keyword; filters for availability, rating, experience; sorting and pagination | ✅ |
| Public worker profile page | ✅ |
| Booking, overlap check, availability logic, reviews, leave | Planned after mid-term (models already designed in `backend/src/models`) |

Out of scope (as in the proposal): AI features, GPS tracking, online payments.

## Tech stack

React 19 (Vite) · Node.js 22 + Express 5 · MongoDB 7 + Mongoose · JWT + bcrypt · Multer · Jest + Supertest · Docker Compose

## Run it

### Option A: Docker Compose (everything)

```bash
cp backend/.env.example backend/.env      # then set JWT_SECRET
docker compose up --build
docker compose exec backend npm run seed  # first time only: admin, categories, sample workers
```

Open http://localhost:5173. MongoDB Compass connects to `mongodb://localhost:27017` (database `kaamly`).

### Option B: Local Node, Mongo in Docker (faster while coding)

```bash
docker compose up -d mongo

cd backend
cp .env.example .env       # change MONGO_URI to mongodb://localhost:27017/kaamly
npm install
npm run seed               # or: npm run seed:reset to wipe and reseed
npm run dev                # API on http://localhost:5000

cd ../frontend
npm install
npm run dev                # UI on http://localhost:5173 (proxies /api to :5000)
```

### Demo accounts (created by the seed script)

| Role | Email | Password |
|---|---|---|
| Admin | admin@kaamly.pk | admin123 |
| Customer | customer@kaamly.pk | password123 |
| Worker (approved) | imran.khan@kaamly.pk | password123 |
| Worker (pending) | zahid.mehmood@kaamly.pk | password123 |

Admins cannot sign up from the website; they are only created by the seed script.

## Tests

MongoDB must be running (`docker compose up -d mongo`). Tests use their own `kaamly_test_*` databases and never touch demo data.

```bash
cd backend
npm test
```

18 tests cover: register / duplicate email / admin sign-up blocked / short password, login wrong password, missing token, customer blocked from admin route (403), worker profile starts pending, worker cannot self-approve, category add (admin only) and deactivate, search returns only approved workers, search by category + city, experience filter, suspended worker hidden, admin pending list.

## Live demo flow (5 minutes)

1. Register a customer, log in, show the role-based menu. Try `/admin` and show it is blocked.
2. Register a worker, fill the profile with a photo, show the **Pending approval** badge.
3. Log in as admin → *Approve workers* → approve the new worker.
4. Log out, search by category + city on the home page, apply a filter, open the profile.
5. Show the data in MongoDB Compass and run `npm test`.

## Project structure

```
Kaamly/
├── backend/
│   ├── server.js                 starts Express after connecting to MongoDB
│   ├── src/
│   │   ├── app.js                Express app, routes, error handler
│   │   ├── config/db.js
│   │   ├── models/               User, Category, WorkerProfile, Booking, Review, Leave
│   │   ├── controllers/          auth, category, worker, admin
│   │   ├── routes/               REST routes + validation (express-validator)
│   │   ├── middleware/           auth (JWT), role, validate, upload (multer), errorHandler
│   │   └── seed.js
│   ├── tests/                    Jest + Supertest
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/                  axios client (adds JWT), role helpers
│   │   ├── context/AuthContext.jsx
│   │   ├── components/           Navbar, ProtectedRoute, WorkerCard, Avatar, Badges
│   │   └── pages/                Home, Login, Register, Search, WorkerDetail,
│   │                             worker/WorkerProfile, admin/{Dashboard,Workers,Categories}
│   └── Dockerfile
├── docs/api.md                   API reference
└── docker-compose.yml
```

## Who owns what

| Member | Files |
|---|---|
| Hazrat Umar | `backend/src/app.js`, `config/`, `models/User.js`, `middleware/auth.js`, `role.js`, `validate.js`, `errorHandler.js`, `routes|controllers/auth*`, `frontend/src/context/`, `components/Navbar.jsx`, `ProtectedRoute.jsx`, `pages/Login.jsx`, `Register.jsx`, `docker-compose.yml`, Dockerfiles |
| Abdul Basit | `models/Category.js`, `WorkerProfile.js`, `middleware/upload.js`, `routes|controllers/category*`, worker profile parts of `worker*`, `pages/worker/`, `pages/admin/AdminCategories.jsx`, `components/Avatar.jsx`, `seed.js` |
| Sajid Nawaz | search and public profile in `workerController.js`, `routes|controllers/admin*`, `pages/Home.jsx`, `Search.jsx`, `WorkerDetail.jsx`, `pages/admin/AdminDashboard.jsx`, `AdminWorkers.jsx`, `components/WorkerCard.jsx`, `Badges.jsx`, `backend/tests/` |
