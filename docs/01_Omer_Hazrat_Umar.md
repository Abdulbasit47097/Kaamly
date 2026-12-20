# Omer (Hazrat Umar): Project setup + Login and roles

**Your modules:** (1) project setup: backend server, database connection, Docker, React base; (2) login and roles: sign up, log in, JWT token, role protection.
**Guide steps:** 1, 2 and 5.
**Your git commit:** `2c6a4d3` "Add Express setup, JWT auth with roles, models, Docker and React base" (+ `55c55eb` .env.example).
**You present:** slides 1 (title), 6 (architecture and database), 8 (progress), 11 (closing), and demo part 1.

---

## 1. What you built, in simple words

### a) Project setup (the base everyone else builds on)
- **Express server** (`server.js`, `app.js`): first connects to MongoDB, then starts the API on port 5000. `app.js` plugs in all route groups: `/api/auth`, `/api/categories`, `/api/workers`, `/api/admin`, plus `/api/health` to check the server is alive.
- **Database connection** (`config/db.js`): reads `MONGO_URI` from the `.env` file and connects with Mongoose.
- **Docker Compose** (`docker-compose.yml`): one command starts 3 containers: `mongo` (MongoDB 7), `backend` (Node API), `frontend` (React). Mongo has a health check so the backend waits until the database is ready. Data is kept in a Docker volume so it survives restarts.
- **Error handling** (`middleware/errorHandler.js`, `utils/httpError.js`): every error comes back as `{ "message": "..." }` with the right code: 400 wrong data, 401 not logged in, 403 wrong role, 404 not found, 500 server error. It also turns MongoDB errors into friendly messages (for example duplicate email → "This email is already in use").
- **Database models**: `User` (the one used now) and the planned `Booking`, `Review`, `Leave` models for after mid-term, so the database design is already in code.
- **React base**: Vite setup, `App.jsx` with all page routes, `main.jsx`, the CSS design (`index.css`), and `api/client.js`, the axios helper that automatically adds the login token to every request.

### b) Login and roles
- **Register** (`POST /api/auth/register`): name, email, password (6+ chars), phone, role. Role can only be `customer` or `worker`. **Nobody can sign up as admin**; the admin is created only by the seed script.
- **Password security**: password is hashed with **bcrypt** before saving. In the database only `passwordHash` is stored, and it is hidden from all API answers.
- **Login** (`POST /api/auth/login`): checks email and password, then returns a **JWT token** (valid 7 days) that contains the user id and role. Wrong password → 401 "Wrong email or password".
- **Who am I** (`GET /api/auth/me`): returns the logged-in user; used when the page reloads.
- **auth middleware** (`middleware/auth.js`): reads `Authorization: Bearer <token>`, verifies it, loads the user. No token or bad token → 401.
- **role middleware** (`middleware/role.js`): `role('admin')` lets only admins through, else 403. Used by Basit's and Sajid's routes too.
- **validate middleware** (`middleware/validate.js`): checks form fields with express-validator and returns 400 with a clear message.
- **Frontend**: `AuthContext.jsx` stores the token in the browser (localStorage) and keeps the user logged in after refresh. `Login.jsx` and `Register.jsx` are the forms. `Navbar.jsx` shows different links per role. `ProtectedRoute.jsx` blocks pages by role (for example a customer opening `/admin` sees "You do not have permission"). `api/roles.js` sends each role to its home page after login (admin → `/admin`, worker → `/worker/profile`, customer → `/search`).

## 2. Files you created (40 files)

**Backend**
| File | Purpose |
|---|---|
| `backend/server.js` | Starts the server after DB connects |
| `backend/src/app.js` | Express app, all routes, 404, error handler |
| `backend/src/config/db.js` | MongoDB connection |
| `backend/src/models/User.js` | User collection: name, email, passwordHash, phone, role |
| `backend/src/models/Booking.js`, `Review.js`, `Leave.js` | Planned collections (after mid-term) |
| `backend/src/models/index.js` | Exports all models |
| `backend/src/controllers/authController.js` | register, login, me |
| `backend/src/routes/authRoutes.js` | Auth URLs + validation rules |
| `backend/src/middleware/auth.js` | JWT check |
| `backend/src/middleware/role.js` | Role check |
| `backend/src/middleware/validate.js` | Form validation result |
| `backend/src/middleware/errorHandler.js` | One place for all errors |
| `backend/src/utils/httpError.js` | Error with a status code |
| `backend/package.json`, `package-lock.json` | Backend libraries and scripts |
| `backend/Dockerfile`, `.dockerignore`, `.env.example` | Backend container and settings |

**Frontend**
| File | Purpose |
|---|---|
| `frontend/src/App.jsx` | All page routes |
| `frontend/src/main.jsx` | Starts React |
| `frontend/src/index.css` | Look and feel |
| `frontend/src/api/client.js` | API helper that adds the token |
| `frontend/src/api/roles.js` | Home page per role |
| `frontend/src/context/AuthContext.jsx` | Login state for the whole app |
| `frontend/src/components/Navbar.jsx` | Top menu by role |
| `frontend/src/components/ProtectedRoute.jsx` | Blocks pages by role |
| `frontend/src/pages/Login.jsx`, `Register.jsx` | Login and sign-up forms |
| `frontend/index.html`, `vite.config.js`, `package.json`, `package-lock.json`, `.gitignore`, `.oxlintrc.json`, `public/favicon.svg` | React/Vite setup |
| `frontend/Dockerfile`, `.dockerignore` | Frontend container |

**Root:** `docker-compose.yml`, `docs/api.md` (API reference).

## 3. How to test your part

Start the app first (see the main guide): `docker compose up --build`, then `docker compose exec backend npm run seed` the first time.

### In the browser
1. Open http://localhost:5000/api/health → `{"status":"ok"}` (server and DB are up).
2. Open http://localhost:5173 → **Sign up** → "I need a worker", fill name, email, phone, password `secret123` → you are logged in, navbar shows your name with a "customer" tag.
3. Sign up again with the **same email** → error "Email is already registered".
4. Try a password of 3 letters → "Password must be at least 6 characters".
5. Open http://localhost:5173/admin while logged in as customer → "You do not have permission to view this page".
6. Refresh the page → you stay logged in (token saved).
7. **Log out**, then **Log in** with a wrong password → "Wrong email or password".
8. Log in as `admin@kaamly.pk / admin123` → you land on the admin dashboard with admin menu links.
9. Log in as `imran.khan@kaamly.pk / password123` → you land on **My profile** (worker menu).
10. Open MongoDB Compass → `mongodb://localhost:27017` → `kaamly` → `users` → the password field is a long hash like `$2b$10$...`, not the real password.

### With PowerShell (shows the API directly)
```powershell
# Login and keep the token
$r = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login -ContentType 'application/json' -Body '{"email":"customer@kaamly.pk","password":"password123"}'
$r.token

# Who am I (works with the token)
Invoke-RestMethod http://localhost:5000/api/auth/me -Headers @{Authorization="Bearer $($r.token)"}

# Customer calling an admin route -> red error with 403
Invoke-RestMethod http://localhost:5000/api/admin/stats -Headers @{Authorization="Bearer $($r.token)"}

# No token -> red error with 401
Invoke-RestMethod http://localhost:5000/api/auth/me
```

### Automated tests (8 tests are yours)
```powershell
cd backend
npm install
npx jest -t "Auth module"
```
Expected: `Tests: 8 passed`. They check: register works and hides the password, duplicate email 400, admin sign-up blocked 400, short password 400, wrong password 401, correct login gives token, `/me` without token 401, customer on admin route 403.

## 4. Questions the panel may ask you

- **Why JWT?** The server does not need to store sessions; the token itself carries the user id and role, and it is signed with a secret so nobody can edit it.
- **Why hash passwords?** If the database leaks, real passwords are not exposed. bcrypt is slow on purpose, so guessing is hard.
- **How is admin created?** Only by the seed script. The register API rejects role "admin".
- **Is the frontend check enough?** No. `ProtectedRoute` only hides pages; the real security is in the backend `auth` + `role` middleware, which returns 401/403.
- **Why Docker?** All three of us get the same MongoDB and Node versions with one command, and the demo runs the same on any laptop.
