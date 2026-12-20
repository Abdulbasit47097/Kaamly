# Kaamly: modules built so far and how to test them

Kaamly is a website where **customers** find verified skilled **workers** (plumber, electrician, carpenter and more) in Kohat and Peshawar. An **admin** checks workers before they are shown to the public.

Tech: React (frontend) → Node.js + Express (backend API) → MongoDB (database). Everything runs with Docker.

## 1. The modules in one table

| # | Module | What it does | Built by |
|---|---|---|---|
| 1 | Project setup | Express server, MongoDB connection, Docker Compose, React app base, error handling | Omer (Hazrat Umar) |
| 2 | Login and roles | Sign up, log in, JWT token, 3 roles (customer, worker, admin), pages blocked by role | Omer (Hazrat Umar) |
| 3 | Worker profile | Worker fills a profile (category, city, skills, charges, photo). New profiles start as **Pending** | Abdul Basit |
| 4 | Service categories | Admin adds, renames, turns off categories (Plumber, Electrician…) | Abdul Basit |
| 5 | Seed data | One command loads admin, demo customer, 10 categories and 10 sample workers | Abdul Basit |
| 6 | Admin approval | Admin dashboard with counts; approve or suspend workers | Sajid Nawaz |
| 7 | Customer search | Search by category + city + keyword, filters, sorting, pages, public worker profile page | Sajid Nawaz |
| 8 | Automated tests | 18 tests (Jest + Supertest) that check all of the above | Sajid Nawaz |

Planned for after mid-term (only the database models exist now): bookings, overlap check, leave, reviews.

## 2. How the pieces connect

1. A user does something on a page (for example clicks **Log in**).
2. The React page sends a request to the API, e.g. `POST /api/auth/login`. After login, every request carries the token.
3. Express checks the token (`auth`), checks the role (`role`), checks the form data (`validate`), then the controller reads or writes MongoDB.
4. The answer goes back to the page as JSON and the page shows it.

## 3. Start the app (Windows, PowerShell, in the Kaamly folder)

```powershell
docker compose up --build
```

First time only, in a second PowerShell window:

```powershell
docker compose exec backend npm run seed
```

Then open:

| What | Address |
|---|---|
| Website | http://localhost:5173 |
| API check | http://localhost:5000/api/health (should show `{"status":"ok"}`) |
| Database (MongoDB Compass) | `mongodb://localhost:27017`, database `kaamly` |

Note: `backend\.env` must exist (copy of `backend\.env.example` with your own `JWT_SECRET`).

## 4. Login credentials (made by the seed command)

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin | admin@kaamly.pk | admin123 | Only way to get an admin. Sign-up page cannot make admins |
| Customer | customer@kaamly.pk | password123 | |
| Worker, approved | imran.khan@kaamly.pk | password123 | Plumber, Kohat |
| Worker, approved | usman.ali@kaamly.pk | password123 | Electrician, Kohat |
| Worker, approved | naveed.iqbal@kaamly.pk | password123 | Carpenter, Kohat |
| Worker, approved | sohail.akhtar@kaamly.pk | password123 | Painter, Kohat |
| Worker, approved | bilal.ahmed@kaamly.pk | password123 | Plumber, Peshawar |
| Worker, approved | fahad.shah@kaamly.pk | password123 | Electrician, Peshawar, **unavailable** |
| Worker, approved | arif.hussain@kaamly.pk | password123 | AC Technician, Peshawar |
| Worker, approved | kamran.yousaf@kaamly.pk | password123 | Mechanic, Peshawar |
| Worker, **pending** | zahid.mehmood@kaamly.pk | password123 | Mason, Kohat (not in search until approved) |
| Worker, **pending** | tariq.jamil@kaamly.pk | password123 | Welder, Peshawar (not in search until approved) |

To start fresh (deletes users, profiles, categories): `docker compose exec backend npm run seed:reset`

## 5. Quick test of every module in the browser (about 10 minutes)

| # | Steps | You should see |
|---|---|---|
| 1 | Open http://localhost:5173 | Home page with a search box and 10 category cards |
| 2 | **Sign up** → "I need a worker" → fill the form | You are logged in, menu shows your name and "customer" |
| 3 | Go to http://localhost:5173/admin | "You do not have permission to view this page" |
| 4 | Log out. **Sign up** → "I offer services" | You land on **My profile** |
| 5 | Fill category, city Kohat, skills, charges, upload a JPG, Save | Profile saved with an amber **Pending approval** badge |
| 6 | Log out. Log in as admin@kaamly.pk / admin123 | Dashboard with counts (customers, workers, pending…) |
| 7 | **Categories** → add "Tile Fixer", edit it, Deactivate it | It moves to inactive and disappears from the home page |
| 8 | **Approve workers** → Pending tab → Approve your new worker | Worker moves to the Approved tab |
| 9 | Log out. Home → choose your worker's category + city Kohat → Search | Your new worker now appears |
| 10 | On the search page try: Availability = Available, Minimum rating 4+, Minimum experience 5+, Sort by Lowest charges, keyword "geyser" | List changes each time |
| 11 | Click a worker card | Public profile page: photo, skills, charges, phone |
| 12 | Admin → Approved tab → Suspend that worker, then search again | Worker is gone from search and its page shows "Worker not found" |
| 13 | In Compass, open `users` | Passwords are saved as a hash, not plain text |

## 6. Run the automated tests (18 tests)

Needs Node.js installed on the laptop. Keep `docker compose up` running (tests use MongoDB on port 27017, in separate `kaamly_test_*` databases, so demo data is safe).

```powershell
cd backend
npm install
npm test
```

Expected last lines: `Tests: 18 passed, 18 total`.

Run one person's part only:

| Part | Command | Tests |
|---|---|---|
| Omer: login and roles | `npx jest -t "Auth module"` | 8 |
| Basit: profile and categories | `npx jest -t "Worker profile and categories"` | 5 |
| Sajid: approval and search | `npx jest -t "Admin approval and search"` | 5 |

## 7. API list (for Postman or the browser)

Base: `http://localhost:5000/api`. Protected routes need header `Authorization: Bearer <token>`.

| Method | Path | Who | Owner |
|---|---|---|---|
| POST | /auth/register | anyone | Omer |
| POST | /auth/login | anyone | Omer |
| GET | /auth/me | logged in | Omer |
| GET | /categories | anyone | Basit |
| POST, PUT, DELETE | /categories, /categories/:id | admin | Basit |
| GET | /workers/me | worker | Basit |
| POST, PUT | /workers/profile | worker | Basit |
| GET | /workers?category=&city=&q=&availability=&minRating=&minExperience=&sort=&page= | anyone | Sajid |
| GET | /workers/:id | anyone | Sajid |
| GET | /admin/stats | admin | Sajid |
| GET | /admin/workers?status=pending | admin | Sajid |
| PATCH | /admin/workers/:id/status | admin | Sajid |

Error codes: 400 wrong data, 401 not logged in, 403 wrong role, 404 not found.

## 8. Who presents what

| Person | Slides (11-slide deck) | Live demo part |
|---|---|---|
| Omer | 1, 6, 8, 11 | Sign up, log in, blocked /admin, hashed password in Compass |
| Abdul Basit | 7, 10 | Worker profile with photo, Pending badge, categories |
| Sajid Nawaz | 2, 3, 4, 5 | Admin approval, search and filters, `npm test` |

Each person has their own file in this folder with full details.
