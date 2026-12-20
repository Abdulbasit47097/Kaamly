# Kaamly REST API (mid-term)

Base URL: `http://localhost:5000/api`. Protected routes need `Authorization: Bearer <token>`.
Errors always return `{ "message": "..." }` with status 400 (validation), 401 (not logged in), 403 (wrong role) or 404.

## Auth (FR-01, FR-02)

| Method | Path | Access | Body / notes |
|---|---|---|---|
| POST | `/auth/register` | public | `name, email, password (6+), phone?, role: customer\|worker` → `201 { token, user }` |
| POST | `/auth/login` | public | `email, password` → `{ token, user }`, wrong password → 401 |
| GET | `/auth/me` | logged in | → `{ user }` |

## Categories (FR-04)

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/categories` | public | active only; `?all=true` includes inactive |
| POST | `/categories` | admin | `{ name }` |
| PUT | `/categories/:id` | admin | `{ name?, isActive? }` |
| DELETE | `/categories/:id` | admin | soft delete (sets `isActive=false`) |

## Worker profile (FR-03)

Send as `multipart/form-data` so a `photo` file (JPG/PNG/WEBP, max 2 MB) can be attached.

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/workers/me` | worker | own profile or `null` |
| POST | `/workers/profile` | worker | `category, city` required; `skills` (comma separated), `experienceYears, area, charges, contactPhone, description, availabilityStatus, photo`. Status always starts `pending` |
| PUT | `/workers/profile` | worker | same fields, all optional; `status` cannot be changed here |

## Search (FR-06, FR-07, FR-08)

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/workers` | public | only **approved** workers. Query: `category, city, availability (available\|unavailable), minRating, minExperience, q (skills/description/area), sort (rating\|experience\|chargesLow\|newest), page, limit` → `{ workers, total, page, pages }` |
| GET | `/workers/:id` | public | approved profile only, else 404 |

## Admin (FR-05)

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/admin/stats` | admin | counts for the dashboard |
| GET | `/admin/workers?status=pending` | admin | list by status |
| PATCH | `/admin/workers/:id/status` | admin | `{ status: approved\|suspended\|pending }` |
