# Sajid Nawaz: Admin approval + Customer search + Automated tests

**Your modules:** (6) admin dashboard and worker approval, (7) customer search with filters and the public worker profile page, (8) the 18 automated tests.
**Guide steps:** 7 and 10.
**Your git commit:** `9a02bf6` "Add worker search and filters, admin approval pages and API tests".
**You present:** slides 2 (problem and objectives), 3 (why Kaamly when similar apps exist), 4 (changes since proposal), 5 (requirements and scope), and demo parts 3 and 4, plus running `npm test`.

---

## 1. What you built, in simple words

### a) Admin dashboard and worker approval
- **Dashboard** (`GET /api/admin/stats`): shows counts of customers, workers, pending, approved and suspended workers, and active categories. The "Pending workers" tile is a link to the approval list.
- **Approval list** (`GET /api/admin/workers?status=pending`): three tabs, Pending / Approved / Suspended, each showing name, email, phone, category, city.
- **Approve / Suspend** (`PATCH /api/admin/workers/:id/status`): admin sets the status to `approved`, `suspended` or back to `pending`. Any other value → 400.
- All admin APIs are protected with Omer's `auth` + `role('admin')`, so a customer or worker gets 403.

### b) Customer search
- **Home page**: pick a service and type a city → goes to the search page. Category cards with icons also open the search.
- **Search API** (`GET /api/workers`): **returns only approved workers.** Pending and suspended workers never appear.
- Filters you can mix:
  - `category` (service type), `city` (exact, not case sensitive: "kohat" = "Kohat")
  - `q` keyword, searched in skills, description and area (e.g. "geyser", "wiring")
  - `availability` = available / unavailable
  - `minRating` (3+, 4+, 4.5+), `minExperience` (1+, 3+, 5+, 10+ years)
  - `sort`: best rated (default), most experienced, lowest charges, newest
  - `page`: 12 workers per page with Previous / Next
- Filters are kept in the page address (e.g. `/search?city=Kohat&sort=chargesLow`), so a search can be refreshed or shared.
- Keyword and city text are made safe before searching (special characters cannot break the query).
- **Worker card** (`WorkerCard.jsx`): photo, name, category, years, area, top 3 skills, rating, availability badge, charges.
- **Public profile page** (`GET /api/workers/:id`, `WorkerDetail.jsx`): full details and contact phone. Email is never shown publicly. If the worker is not approved → "Worker not found" (404).
- **Badges** (`Badges.jsx`): availability (green / grey), status (amber / green / red), stars with review count.

### c) Automated tests (Jest + Supertest)
- 18 tests that call the real API and a real MongoDB.
- They use their own test databases (`kaamly_test_1`, ...) that are wiped after each test, so demo data is never touched.
- `setup.js` connects and cleans the test DB; `helpers.js` quickly creates a user, an admin or a category.

## 2. Files you created (13 files)

| File | Purpose |
|---|---|
| `backend/src/controllers/adminController.js` | listWorkers, setWorkerStatus, stats |
| `backend/src/routes/adminRoutes.js` | Admin URLs, admin-only, validation |
| `frontend/src/pages/Home.jsx` | Landing page with search box and category cards |
| `frontend/src/pages/Search.jsx` | Search page with filters, sort, pages |
| `frontend/src/pages/WorkerDetail.jsx` | Public worker profile |
| `frontend/src/pages/admin/AdminDashboard.jsx` | Admin counts |
| `frontend/src/pages/admin/AdminWorkers.jsx` | Approve / Suspend with tabs |
| `frontend/src/components/WorkerCard.jsx` | One worker in the results |
| `frontend/src/components/Badges.jsx` | Status, availability and star badges |
| `backend/tests/setup.js` | Test database connect / clear |
| `backend/tests/helpers.js` | Test shortcuts |
| `backend/tests/auth.test.js` | 8 login and role tests |
| `backend/tests/worker.test.js` | 10 profile, category, approval and search tests |

**Also your logic:** the `search()` and `getById()` functions in `workerController.js` and the search URLs in `workerRoutes.js`. Those two files were committed in Basit's commit because they share the file with his profile code, so say "the search part of the worker controller".

## 3. How to test your part

Start the app first: `docker compose up --build`, then `docker compose exec backend npm run seed` the first time.

### Admin approval (browser)
1. Log in as `admin@kaamly.pk / admin123` → dashboard shows the counts (after seed: 2 pending, 8 approved).
2. Click **Pending workers** → Zahid Mehmood and Tariq Jamil are listed.
3. Click **Approve** on Zahid Mehmood → he leaves the Pending tab; open the **Approved** tab → he is there. Dashboard: pending 1, approved 9.
4. Log out → search Mason in Kohat → Zahid now appears.
5. Back as admin → Approved tab → **Suspend** Zahid → search again → he is gone; his old profile link shows "Worker not found".
6. Log in as `customer@kaamly.pk / password123` and open http://localhost:5173/admin/workers → no permission.

### Search (browser, no login needed)
1. Home → service **Plumber**, city **Kohat** → Search → Imran Khan only.
2. City **Peshawar**, no category → Bilal, Fahad, Arif, Kamran (the pending Tariq is **not** shown).
3. Availability **Available** → Fahad Shah (unavailable) disappears.
4. Minimum rating **4.5+** → only 4.5 and above (Usman 4.8, Arif 4.7, Imran 4.6, Naveed 4.5).
5. Minimum experience **10+** → Usman Ali (10) and Naveed Iqbal (12).
6. Keyword **geyser** → Imran Khan. Keyword **wiring** → Usman Ali.
7. Sort **Lowest charges** → Sohail Akhtar (Rs 1000) first.
8. Click any card → public profile with skills, charges, area and phone.
9. Type city "kohat" in small letters → same results as "Kohat".

### With the browser address bar (API directly, gives JSON)
- http://localhost:5000/api/workers
- http://localhost:5000/api/workers?city=Kohat&sort=experience
- http://localhost:5000/api/workers?q=wiring
- http://localhost:5000/api/workers?minRating=9 → 400 "minRating must be 0-5"

### With PowerShell (admin APIs)
```powershell
$a = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login -ContentType 'application/json' -Body '{"email":"admin@kaamly.pk","password":"admin123"}'
$h = @{Authorization="Bearer $($a.token)"}
Invoke-RestMethod http://localhost:5000/api/admin/stats -Headers $h
(Invoke-RestMethod "http://localhost:5000/api/admin/workers?status=pending" -Headers $h).workers | Select-Object _id, city, status
```

### Automated tests (all 18; 5 of them are about your module)
Needs Node.js on the laptop and `docker compose up` running.
```powershell
cd backend
npm install
npm test                                   # all 18, expected: Tests: 18 passed, 18 total
npx jest -t "Admin approval and search"    # only your 5
```
Your 5 tests check: search shows only approved workers, search by category + city, minimum experience filter, suspended worker disappears from search and profile page, admin can list pending workers.

## 4. Questions the panel may ask you

- **How do you make sure customers only see verified workers?** The search and profile APIs always add `status: "approved"` on the server. Even if someone calls the API directly, pending or suspended workers are not returned. A test proves it.
- **How is pagination done?** `skip` and `limit` in MongoDB (12 per page), plus a total count to know how many pages.
- **Is search fast?** There is an index on status + category + city in the WorkerProfile model, which is exactly what the search filters on.
- **Why automated tests?** They re-check 18 rules in seconds after every change, so a new feature does not quietly break login or approval.
- **Why does the app exist when Mahir Company and others exist?** (slide 3) They either assign any free worker or make you wait for bids. Kaamly lets the customer choose a specific local worker, and after mid-term shows real availability from bookings. We focus on Kohat and Peshawar.
