# Abdul Basit: Worker profile + Service categories + Seed data

**Your modules:** (3) worker profile with photo upload, (4) service categories managed by admin, (5) seed data for the demo.
**Guide step:** 6.
**Your git commit:** `899c3ef` "Add worker profile, categories, photo upload and seed data" (+ `6920f0c` run notes).
**You present:** slide 7 (class and sequence diagrams), slide 10 (plan to final defense and risks), and demo part 2.

---

## 1. What you built, in simple words

### a) Worker profile
- A worker logs in and opens **My profile**. The first time, the form is empty; after saving, the same form is used to edit.
- Fields: **category** and **city** (required), skills (comma separated, e.g. "Pipe fitting, Leak repair"), years of experience (0 to 60), area, charges per visit (Rs), contact phone, description, availability (available / unavailable) and a **photo**.
- **Every new profile starts as `pending`.** It is not shown in public search until the admin approves it (Sajid's part).
- **A worker cannot approve themselves.** Only certain fields can be edited (a fixed list in `workerController.js`); if someone sends `status: "approved"`, it is simply ignored.
- One worker = one profile. Creating a second one gives "Profile already exists, edit it instead".
- The chosen category must exist and be active, else "Please choose a valid category".
- The page shows a coloured badge: amber **Pending approval**, green **Approved**, red **Suspended**.

APIs: `GET /api/workers/me` (my profile), `POST /api/workers/profile` (create), `PUT /api/workers/profile` (edit). All need a worker login.

### b) Photo upload
- Done with **Multer** (`middleware/upload.js`). The form is sent as `multipart/form-data`.
- Only **JPG, PNG, WEBP**, max **2 MB**. Anything else → "Only JPG, PNG or WEBP images are allowed" or "File too large".
- The file is saved in `backend/uploads/` with a unique name (user id + time), and the profile stores its link, e.g. `/uploads/6650...-1734700000.jpg`.
- `Avatar.jsx` shows the photo, or the person's initials if there is no photo.

### c) Service categories
- Category = type of service (Plumber, Electrician, Carpenter…). Fields: `name` (unique) and `isActive`.
- **Anyone** can read the active list (`GET /api/categories`); it fills the dropdowns and the home page cards.
- **Only admin** can add (`POST`), rename or turn on/off (`PUT`), and deactivate (`DELETE`).
- **Delete is a "soft delete"**: it sets `isActive = false` instead of removing it, so workers who already use that category do not break.
- Admin screen: `AdminCategories.jsx` (add, edit, Deactivate / Activate buttons).

### d) Seed data
- `npm run seed` fills the database for the demo: 1 admin, 1 customer, 10 categories, 10 workers (8 approved, 2 pending) in Kohat and Peshawar.
- Safe to run many times (it does not make duplicates). `npm run seed:reset` wipes users, profiles and categories first.

## 2. Files you created (14 files)

| File | Purpose |
|---|---|
| `backend/src/models/WorkerProfile.js` | Worker profile collection (user, category, skills, city, charges, photoUrl, status, availability, rating) |
| `backend/src/models/Category.js` | Category collection (name, isActive) |
| `backend/src/controllers/workerController.js` | Create / edit / get own profile (the file also holds Sajid's search functions) |
| `backend/src/routes/workerRoutes.js` | Worker URLs + validation rules (also holds Sajid's search URLs) |
| `backend/src/controllers/categoryController.js` | list, create, update, deactivate |
| `backend/src/routes/categoryRoutes.js` | Category URLs, admin-only for changes |
| `backend/src/middleware/upload.js` | Photo upload rules (type, 2 MB) |
| `backend/src/seed.js` | Demo data |
| `backend/uploads/.gitkeep` | Keeps the empty uploads folder in git |
| `frontend/src/pages/worker/WorkerProfile.jsx` | Worker's profile form with photo preview and status badge |
| `frontend/src/pages/admin/AdminCategories.jsx` | Admin category screen |
| `frontend/src/components/Avatar.jsx` | Photo or initials |
| `README.md`, `.gitignore` | Project readme and ignored files |

Also: `how to run it.txt` and `steps.txt` (notes).

## 3. How to test your part

Start the app first: `docker compose up --build`, then `docker compose exec backend npm run seed` the first time.

### Seed data
1. Run `docker compose exec backend npm run seed` → prints "Seed done." and the demo logins.
2. In MongoDB Compass (`mongodb://localhost:27017` → `kaamly`): `categories` has 10, `workerprofiles` has 10, `users` has 12.

### Worker profile (browser)
1. Go to http://localhost:5173 → **Sign up** → "I offer services" → fill the form → you land on **My profile**.
2. Click **Save** without a category or city → the form asks for them.
3. Fill: category Plumber, city Kohat, area KDA, skills "Pipe fitting, Geyser install", experience 4, charges 1500, phone, description. Upload a **JPG under 2 MB** → preview shows → **Save**.
4. You see "Profile submitted. An admin will review it shortly." and an amber **Pending approval** badge.
5. Refresh the page → all data and photo are still there (saved in MongoDB).
6. Change charges to 1800 → Save ("Profile updated.") → refresh → 1800 stays.
7. Try uploading a PDF or an image bigger than 2 MB → error message, nothing saved.
8. Compass → `workerprofiles` → your record has `status: "pending"` and a `photoUrl`.
9. Log in as `zahid.mehmood@kaamly.pk / password123` → an existing pending profile opens in edit mode.

### Categories (browser, as admin)
1. Log in as `admin@kaamly.pk / admin123` → **Categories**.
2. Add "Tile Fixer" → appears in the list. Add "Plumber" again → error, name already in use.
3. **Edit** "Tile Fixer" → rename to "Tiles" → Save.
4. **Deactivate** "Tiles" → open the home page → it is no longer in the category cards or dropdowns. **Activate** brings it back.
5. Log in as a customer and open http://localhost:5173/admin/categories → no permission.

### With PowerShell
```powershell
# Public list of categories
Invoke-RestMethod http://localhost:5000/api/categories

# Admin adds a category
$a = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login -ContentType 'application/json' -Body '{"email":"admin@kaamly.pk","password":"admin123"}'
Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/categories -ContentType 'application/json' -Headers @{Authorization="Bearer $($a.token)"} -Body '{"name":"Gardener"}'

# Worker reads own profile
$w = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login -ContentType 'application/json' -Body '{"email":"imran.khan@kaamly.pk","password":"password123"}'
(Invoke-RestMethod http://localhost:5000/api/workers/me -Headers @{Authorization="Bearer $($w.token)"}).profile
```

### Automated tests (5 tests are yours)
```powershell
cd backend
npm install
npx jest -t "Worker profile and categories"
```
Expected: `Tests: 5 passed`. They check: new profile starts pending and skills are split into a list, customer cannot create a worker profile (403), worker cannot approve themselves, admin can add a category but customer cannot, deactivated category is hidden from the public list.

## 4. Questions the panel may ask you

- **Why does a profile start as pending?** So the admin can verify the worker first; customers only see checked workers. This is our trust point.
- **Why soft delete for categories?** Workers already linked to a category would break if it were removed. Turning it off hides it from new choices but keeps old data correct.
- **Where are photos stored?** On the server disk in `uploads/` (a Docker volume), and MongoDB keeps only the link. Cloud storage can come later.
- **How do you stop a worker from approving themselves?** The controller only copies a fixed list of allowed fields; `status` is not in that list. A test proves it.
- **What is your next step after mid-term?** Booking requests: customer requests a time, worker accepts or rejects (FR-13, 14, 19).
