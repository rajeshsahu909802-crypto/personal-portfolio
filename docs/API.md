# API reference (implemented in this release)

Base URL (dev): `http://localhost:5000` (the website reaches it through the Vite proxy at `http://localhost:5173/api`).

**Response format**
```jsonc
{ "success": true,  "data": { ... }, "meta": { "page": 1, "limit": 12, "total": 2, "pages": 1 } }
{ "success": false, "message": "Please fix the highlighted fields", "errors": { "title": "Title is too short" } }
```
**Status codes**: `200` ok · `201` created · `400` validation · `401` not logged in · `403` forbidden / missing CSRF header · `404` not found · `409` duplicate · `413` too large · `429` too many requests · `500` server error.

**Authentication**: `POST /api/auth/login` sets an **httpOnly cookie** (`rajesh_admin_token`). Browsers send it automatically. For `POST/PUT/PATCH/DELETE` with the cookie, also send the header `X-Requested-With: XMLHttpRequest` (the React app does this for you). `Authorization: Bearer <token>` is also accepted for tools like curl.

## Health
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | none | `{ status, database, uptimeSeconds }`. `503` if MongoDB is down |

## Auth: `/api/auth`
| Method | Path | Auth | Body | Notes |
| --- | --- | --- | --- | --- |
| POST | `/login` | none | `{ email, password }` | Rate-limited (failed attempts: 10 / 15 min / IP). 5 wrong passwords lock the account for 15 min. Same `401` message for unknown email and wrong password |
| POST | `/logout` | admin | n/a | Clears the cookie **and** invalidates the token server-side |
| GET | `/me` | admin | n/a | Current admin (no password hash) |
| POST | `/change-password` | admin | `{ currentPassword, newPassword }` | New password: 12+ chars, lower + UPPER + digit. Signs out other sessions |

## Projects: `/api/projects`
Project fields: `title*` (2–120) · `description*` (5–300) · `details` (≤4000) · `features[]` (≤10) · `stack[]` (≤20) · `category` (`MERN Stack | AI-Based | Cybersecurity | Web Development | Other`) · `status` (`planned | in-progress | completed`) · `completedAt` (date) · `github` / `live` (`http(s)://…` or empty) · `published` · `featured` · files `thumbnail` (1) and `images` (≤8).
Images: JPG / PNG / WebP only, ≤ 5 MB each. The real file content is checked, not just the extension. Saved as `/uploads/projects/<random-uuid>.<ext>`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/` | none | **Published** projects only. Query: `page, limit(≤50), category, featured, search`. Returns the public shape (no admin fields) |
| GET | `/:idOrSlug` | none | One published project |
| GET | `/admin/list` | admin | All projects. Extra query: `published=true|false` |
| GET | `/admin/:id` | admin | One project (any state) |
| POST | `/` | admin | Create. **multipart/form-data**. `stack` and `features` may be JSON arrays (`'["React","Node"]'`) or comma/newline lists |
| PUT | `/:id` | admin | Partial update (only fields you send change). Extra fields: `removeThumbnail=true`, `removeImages=["/uploads/projects/…"]`. New `thumbnail` replaces the old one |
| PATCH | `/:id/publish` | admin | `{ "value": true }` (omit `value` to flip) |
| PATCH | `/:id/feature` | admin | same |
| DELETE | `/:id` | admin | Deletes the record and its image files |

Example (PowerShell): log in, then list admin projects
```powershell
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-RestMethod http://localhost:5000/api/auth/login -Method Post -WebSession $s `
  -ContentType 'application/json' -Headers @{ 'X-Requested-With'='XMLHttpRequest' } `
  -Body '{"email":"you@example.com","password":"YOUR-PASSWORD"}'
Invoke-RestMethod http://localhost:5000/api/projects/admin/list -WebSession $s
```

## Admin dashboard: `/api/admin`
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/dashboard` | admin | Live statistics computed from MongoDB: `stats` (visitors, pageViews, projects / published / featured, certificates, feedback, averageRating, messages, unreadMessages), `monthlyVisitors` (12 months), `projectsByCategory`, `certificatesByCategory`, `recentVisits`, `recentFeedback` |

## Static files
`GET /uploads/projects/<file>` and `/uploads/profile/<file>` are public (images on the website). `uploads/certificates` and `uploads/resume` are **not** served directly; they get their own access rules in Phases 4 and 8.

## Planned (not built yet)
`/api/certificates` (P4) · `/api/personal-info`, `/api/skills`, `/api/education`, `/api/experience`, `/api/achievements` (P5) · `/api/feedback`, `/api/contact` (P6) · `/api/analytics` (P7) · `/api/resume`, `/api/uploads` (P8) · `/api/admin/database`, `/api/admin/settings` (P9).
