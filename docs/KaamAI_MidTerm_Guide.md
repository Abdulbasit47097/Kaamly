# KaamAI – Mid-Term Step-by-Step Guide

**Defense:** Tuesday, 22 December 2026 (15 min: 5 min slides, 5 min live demo, 5 min Q&A)
**Today:** Saturday, 19 December 2026 → you have **3 working days**.
**Target:** requirements final, design complete, **20–25% of the system working end to end**.

---

## 0. How many steps are enough for mid-term?

**Steps 1–11 below are enough for the mid-term.** Steps 12+ (listed at the end) are for after the defense.

| Day | Steps | Result |
|---|---|---|
| Sat 19 Dec | 1–5 | Repo, Docker, DB, requirements and design diagrams, login working |
| Sun 20 Dec | 6–8 | Worker profiles, categories, admin approval, search and filter working |
| Mon 21 Dec | 9–11 | Tests, report, slides, demo rehearsal, print and sign |

> The panel checks: "A working module runs from the **UI → API → database**, not a screen with no logic." Every module below must meet that rule.

### What counts as ~20–25% for KaamAI

| Module | Built for mid-term? |
|---|---|
| Project setup, Docker, MongoDB | ✅ |
| Auth (register/login, roles: customer, worker, admin) | ✅ |
| Worker profile create/edit | ✅ |
| Service categories (admin manages) | ✅ |
| Admin approves/suspends workers | ✅ |
| Customer search and filter of workers + profile page | ✅ |
| Booking request (basic create only) | ⭐ stretch, only if time remains |
| Booking conflict check, availability logic, reviews, full admin | ❌ after mid-term |

---

## 1. Split the work (do this first, 15 minutes)

Every member must show **their own commits** and explain **their own code**. Do not commit for each other.

| Member | Owns | Also presents |
|---|---|---|
| **Hazrat Umar** | Backend core: Express setup, MongoDB models, auth (JWT), role middleware | Architecture, ERD, auth demo |
| **Abdul Basit** | Worker module: profile API + React pages, categories, image upload | Class and sequence diagrams, worker demo |
| **Sajid Nawaz** | Customer module: search/filter API + React pages, admin approval page, tests | Requirements, testing, search and admin demo |

Rule: everyone writes the report section for the part they built.

---

## 2. Step 1 – Repository and project skeleton (Sat, ~1 hr)

1. Create a **GitHub repo** `kaamai` (private), add supervisor and panel members later as collaborators.
2. Each member clones it and works on their own branch (`feature/auth`, `feature/worker`, `feature/search`), merging via pull requests.
3. Folder structure:

```
kaamai/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/        (User, WorkerProfile, Category, Booking, Review, Leave)
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/    (auth.js, role.js)
│   │   └── app.js
│   ├── tests/
│   ├── server.js
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/ (pages, components, api, context)
│   └── Dockerfile
├── docs/                  (ERD, diagrams, report drafts)
├── docker-compose.yml
├── .gitignore
└── README.md
```

4. Initialise:
```bash
cd backend && npm init -y
npm i express mongoose cors dotenv bcryptjs jsonwebtoken multer express-validator
npm i -D nodemon jest supertest
cd ../frontend && npm create vite@latest . -- --template react
npm i axios react-router-dom
```
5. **Commit rule:** small commits with clear messages, at least daily, from all three.

---

## 3. Step 2 – Docker and MongoDB (Sat, ~1 hr)

`docker-compose.yml`:
```yaml
services:
  mongo:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongo_data:/data/db]
  backend:
    build: ./backend
    ports: ["5000:5000"]
    env_file: ./backend/.env
    depends_on: [mongo]
  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    depends_on: [backend]
volumes:
  mongo_data:
```
`backend/.env.example`:
```
PORT=5000
MONGO_URI=mongodb://mongo:27017/kaamai
JWT_SECRET=change_me
```
**Done when:** `docker compose up` starts all three, and MongoDB Compass connects to `mongodb://localhost:27017`.

> Tip: if Docker is slow on a laptop, develop with local Node and only run Mongo in Docker, but still show `docker compose up` working in the report.

---

## 4. Step 3 – Final requirements (Sat, ~1.5 hrs, whole group)

Write these in `docs/requirements.md` (they become Chapter b of the report). Use IDs so they are testable.

### Functional requirements (examples, finalise together)
| ID | Requirement | Mid-term? |
|---|---|---|
| FR-01 | User can register as customer or worker | ✅ |
| FR-02 | User can log in/out; access depends on role | ✅ |
| FR-03 | Worker can create/edit profile (category, skills, experience, city/area, charges, contact, photo) | ✅ |
| FR-04 | Admin can add/edit/deactivate service categories | ✅ |
| FR-05 | Admin can approve or suspend worker profiles; only approved appear publicly | ✅ |
| FR-06 | Customer can search workers by category and city | ✅ |
| FR-07 | Customer can filter by availability, rating, experience | ✅ (availability = manual field for now) |
| FR-08 | Customer can view worker profile page | ✅ |
| FR-09 | Customer can send booking request | later (or stretch) |
| FR-10 | Worker accepts/rejects request | later |
| FR-11 | System rejects overlapping confirmed bookings | later |
| FR-12 | Busy Today / Available calculated from bookings and leave | later |
| FR-13 | Customer reviews only completed bookings | later |

### Non-functional requirements
- Passwords hashed (bcrypt); JWT authentication
- Responsive UI (mobile and desktop browsers)
- Search results return within ~2 seconds on sample data
- Runs via Docker Compose
- Input validation on all forms and APIs

### Use cases (draw in draw.io, one diagram)
Actors: **Customer, Worker, Admin**
- Customer: Register/Login, Search Workers, View Profile, Request Booking, Rate Worker
- Worker: Register/Login, Manage Profile, Manage Requests, Set Leave
- Admin: Manage Categories, Approve/Suspend Workers, View Bookings

Also write 5–6 **user stories** ("As a customer, I want to filter plumbers in Kohat so that I can pick one nearby").

Mark clearly in the report what is **in scope now** and what is **planned**. Scope is fixed after this step. Keep the proposal exclusions (no AI, GPS, payments).

---

## 5. Step 4 – Database design / ERD (Sat, ~1 hr)

Design **all** collections now (the panel wants complete design), even if only some are built.

```
User            { _id, name, email, passwordHash, phone, role[customer|worker|admin], createdAt }
Category        { _id, name, isActive }
WorkerProfile   { _id, user→User, category→Category, skills[], experienceYears, city, area,
                  description, charges, photoUrl, status[pending|approved|suspended],
                  availabilityStatus[available|unavailable], avgRating, reviewCount }
Booking         { _id, customer→User, worker→WorkerProfile, jobDetails, date, startTime, endTime,
                  status[requested|confirmed|completed|cancelled|rejected] }
Review          { _id, booking→Booking, customer→User, worker→WorkerProfile, rating(1-5), comment }
Leave           { _id, worker→WorkerProfile, fromDateTime, toDateTime, reason }
```
Relationships: User 1–1 WorkerProfile (if worker); Category 1–N WorkerProfile; WorkerProfile 1–N Booking; Booking 1–0..1 Review; WorkerProfile 1–N Leave.

**Deliverable:** ERD in draw.io, exported as PNG into `docs/`.
**Build now:** create the Mongoose models for **all** of these (it is cheap), but only wire the APIs for User, Category, WorkerProfile.

---

## 6. Step 5 – Auth module (Sat, Hazrat Umar)

**Backend**
- `POST /api/auth/register` (name, email, password, phone, role = customer|worker)
- `POST /api/auth/login` → returns JWT + user
- `GET /api/auth/me`
- Middleware: `auth` (verify JWT), `role('admin')` etc.
- Seed script creating **one admin** user and the default categories (Plumber, Electrician, Carpenter, AC Technician, Painter, Mechanic, Cleaner, Mason, Welder, General Labour).

**Frontend**
- Pages: Register, Login; `AuthContext` storing token; protected routes by role; navbar showing role-based links.

**Done when:** you can register, log in, and an admin-only route rejects a customer, all visible in MongoDB Compass.

---

## 7. Step 6 – Worker profile and categories (Sun, Abdul Basit)

**Backend**
- `GET /api/categories` (public), `POST/PUT/DELETE /api/categories` (admin)
- `POST /api/workers/profile` (worker creates, status = `pending`)
- `PUT /api/workers/profile` (worker edits own)
- `GET /api/workers/me`
- Image upload with `multer` → save to `/uploads`, store URL

**Frontend**
- Worker dashboard: profile form (category dropdown from API, skills, experience, city, area, charges, description, photo)
- Shows "Pending approval" or "Approved" badge
- Admin: Categories management page (list, add, edit, deactivate)

**Done when:** a worker fills the form in the browser, the data lands in MongoDB, and reloading shows it.

---

## 8. Step 7 – Admin approval and customer search (Sun, Sajid Nawaz)

**Backend**
- `GET /api/admin/workers?status=pending`
- `PATCH /api/admin/workers/:id/status` (approve | suspend)
- `GET /api/workers?category=&city=&availability=&minRating=&minExperience=&q=` returns **only approved** workers, with pagination
- `GET /api/workers/:id` (public profile)

**Frontend**
- Admin: Pending workers table with Approve/Suspend buttons
- Customer: Home page with category cards; Search page with filters; Worker card list; Worker profile page (skills, area, charges, availability badge, rating placeholder)

**Done when:** worker registers → admin approves → customer finds them by category and city → opens profile. **This is your 5-minute live demo flow.**

---

## 9. Step 8 – Stretch: basic booking request (Sun evening, only if Steps 5–7 are done)

- `POST /api/bookings` (customer; worker, date, time, job details; status `requested`)
- `GET /api/bookings/my` and worker's incoming requests list
- "Request this worker" button on the profile page

If you build it, say in the report that conflict checking and availability logic come next. If you don't, do **not** show a dead button. Hide it.

---

## 10. Step 9 – Class and sequence diagrams (Sun/Mon, ~2 hrs, draw.io)

Required by the panel. Draw:

1. **Architecture diagram**: React (browser) → Express REST API → MongoDB, all in Docker Compose; JWT auth layer.
2. **Class diagram**: User, WorkerProfile, Category, Booking, Review, Leave (attributes and methods, with relationships).
3. **Sequence diagrams** (at least 3):
   - Register / Login
   - Worker creates profile → Admin approves
   - Customer searches and views worker (and, as planned, the booking request with conflict check)
4. **UI mock-ups/screenshots**: take them from your built pages; for unbuilt pages (booking, reviews) do simple wireframes.

Each member draws the diagrams for their own module so they can explain them in Q&A.

---

## 11. Step 10 – Basic tests (Mon morning, ~2 hrs, Sajid leads, all contribute)

The panel expects "basic tests of the modules built so far".

**Automated (Jest + Supertest)**, aim for ~10–15 tests:
- Register with valid data → 201; duplicate email → 400
- Login wrong password → 401
- Customer cannot access admin route → 403
- Worker creates profile → status `pending`
- Search returns **only approved** workers
- Search by category + city returns correct results

**Manual test table** in the report (ID, scenario, input, expected, actual, pass/fail). Add a **Postman collection** exported into `docs/`.

---

## 12. Step 11 – Mid-term report, slides, demo (Mon, rest of day)

### Report (hard copy, supervisor-signed, similarity ≤ 18%)
Chapters required by the panel:

| Section | Content |
|---|---|
| a. Introduction | Problem, objectives, scope, **changes made after the proposal defense** |
| b. Requirements | FR/NFR table, use case diagram, user stories |
| c. System design | Architecture, ERD, class diagrams, sequence diagrams, mock-ups |
| d. Implementation so far | Modules done, tools (React, Node, Express, MongoDB, Docker, Postman, Compass), screenshots |
| e. Testing so far | Test cases and results |
| f. Plan for remaining work | Timeline to final defense, risks and mitigation, **who does what** |
| g. References | Fix numbering (see below) |

**Important to-dos**
- ✅ Look up the **proposal defense feedback** and list every change the panel asked for, and show that each is done. This is worth 4 marks.
- ✅ Write in **your own words**; run a **similarity check** and attach the report. If you used AI help for any text or code, acknowledge it and be ready to explain it.
- ✅ Get Mr. Adnan to **sign** the hard copy (unsigned reports are not accepted). Contact him today, not Monday night.
- ✅ Print on time. Late or missing items lose marks.

**Fixes in your proposal references (carry into the report)**
- Reference list order is jumbled ([14], [13], [12], [11], [10] at the end); renumber 1…N in order of first citation.
- [8] React, [9] Node.js and [10] Express are listed but never cited in the text. Cite them in the tools section or remove them.
- "Table 1" is used twice; renumber tables.
- Methodology phases are numbered 9–13; restart at 1.

### Slides (PDF or PPTX, ~8–10 slides for 5 minutes)
1. Title and team
2. Problem and objectives (one slide)
3. Changes since proposal
4. Requirements and scope (done now vs later)
5. Architecture and ERD
6. Class and sequence diagram (one key each)
7. Progress vs plan (table: done / in progress / remaining)
8. Demo flow and who shows what
9. Remaining plan and risks

### Demo rehearsal (run it 3 times)
Run **live on your own laptop**, no videos or screenshots. Flow (5 min):
1. Hazrat: register a customer, log in (JWT, role-based menu)
2. Abdul: register a worker, fill profile with photo → shows "Pending"
3. Sajid: log in as admin → approve the worker
4. Sajid: customer searches by category + city + filter → opens profile
5. Show the data in **MongoDB Compass** and run the automated tests

**Prep checklist:** seed data (5–10 workers in Kohat and Peshawar across categories); `docker compose up` works from a clean start; laptop charged; code open in IDE; slides copied on USB; arrive **15 minutes early**; test the projector.

### Q&A preparation
Each member must be able to **explain and change their own code live** and describe how the whole system works. Practice questions: "How does JWT work here?", "Why MongoDB?", "How will you prevent overlapping bookings?", "How will Busy Today be calculated?".

---

## 13. Steps after mid-term (continue later)

| Step | Task |
|---|---|
| 12 | Booking requests with worker accept/reject |
| 13 | **Overlap-conflict check** on the backend and a DB-level safeguard |
| 14 | **Availability logic** (Busy Today / Available / On Leave) with the Leave module |
| 15 | Ratings and reviews (completed bookings only), average rating update |
| 16 | Full admin panel (users, reports, booking records) |
| 17 | UI polish, validation hardening, responsive checks |
| 18 | Full testing (concurrent booking tests, availability transitions), Postman suite |
| 19 | Final report, user manual, demo for final defense |

---

## 14. Final checklist before Tuesday

- [ ] Every member has several commits in the repo, and the repo is shared with the supervisor and panel
- [ ] `docker compose up` works from scratch
- [ ] 20–25% working end to end (auth, worker profile, categories, admin approval, search)
- [ ] ERD, class, sequence, use case and architecture diagrams done
- [ ] Tests written and passing
- [ ] Report printed, similarity report attached (≤ 18%), signed by Mr. Adnan
- [ ] Slides exported as PDF/PPTX
- [ ] Each member knows their own code and the whole flow
- [ ] Arrive 15 minutes early

Good luck. Once the defense is done, send the next message and we'll start Step 12.
