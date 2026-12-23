# Rajesh.dev: Portfolio website + Admin dashboard (MERN)

A React + Tailwind portfolio with its own **Node.js + Express** backend and a **local MongoDB** database on your laptop. The admin panel lets you manage portfolio content without editing source code.

> **Status: Phases 1–3 complete, plus the first working CMS module (Projects, which is Phase 4 part 1).** Everything marked ✅ below was implemented **and tested** (28 automated API tests against a real MongoDB 7, plus a scripted browser run through login → create → publish → public site → delete → logout). Items marked ⏳ are planned and the admin panel shows a "coming soon" page for them. No dummy data is shown anywhere.

| Area | Status |
| --- | --- |
| Phase 1: inspect existing portfolio, keep design + features | ✅ Public site unchanged; now lives in `src/pages/PublicSite.jsx` |
| Phase 2: local MongoDB connection, 13 collections, indexes, health check | ✅ |
| Phase 3: admin auth (bcrypt + JWT cookie), protected routes, sidebar layout, live dashboard | ✅ |
| Phase 4: Project CRUD (publish, feature, thumbnail, gallery, search, filters, pagination) | ✅ · Certificates CRUD ⏳ |
| Public site reads **published projects from MongoDB** (falls back to `src/data/projects.js` if the API is offline) | ✅ |
| Phase 5 Personal info / skills / education / experience / achievements CMS | ⏳ |
| Phase 6 Feedback + contact messages + Nodemailer | ⏳ (schemas ready) |
| Phase 7 Visitor analytics | ⏳ (schema + retention index ready; dashboard chart shows an honest empty state until then) |
| Phase 8 Resume + file manager | ⏳ |
| Phase 9 DB health, backup/restore UI, error-log viewer | ⏳ (manual `mongodump` guide in `docs/WINDOWS-SETUP.md` works today) |
| Phase 10–11 Full integration, deployment docs | ⏳ (security checklist already in `docs/SECURITY.md`) |

## Quick start (Windows 11 / PowerShell / VS Code)
Full guide with MongoDB installation: **[docs/WINDOWS-SETUP.md](docs/WINDOWS-SETUP.md)**. The short version, once MongoDB is installed and running:

```powershell
npm run install:all
cd server
Copy-Item .env.example .env      # then edit .env: JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed:admin               # creates your admin; afterwards delete ADMIN_PASSWORD from .env
npm run seed:projects            # optional: loads EventMate + WorkSphere into MongoDB
npm run dev                      # terminal 1: API on http://localhost:5000

# new terminal, project root:
npm run dev                      # terminal 2: website on http://localhost:5173
```
Public site → http://localhost:5173 · Admin → http://localhost:5173/admin

## How the pieces fit together (read this first)

```
Browser ── http://localhost:5173 ──► Vite dev server (React)
                                       │  /api/*  and  /uploads/*  are forwarded ("proxy")
                                       ▼
                                  Express API  :5000 ──► MongoDB  127.0.0.1:27017 / rajesh_portfolio
                                       │
                                       └─ saves uploaded images in  server/uploads/
```
* **React** draws the pages. It never touches the database; it only calls the API.
* **Express** is the only thing allowed to talk to MongoDB. Every request passes through the same chain: security headers → CORS → body parsing → sanitizer → rate limit → route → (login check) → validation → controller → MongoDB.
* **Mongoose** describes each collection (fields, rules, indexes) so MongoDB rejects bad data.
* The **login cookie** is `httpOnly`: your React code cannot read it, so a script injected into the page cannot steal it. The browser attaches it to every API call automatically.
* Because the Vite proxy makes the browser see only *one* origin (5173), cookies and CORS "just work" in development.

## What each phase did (step by step)

**Phase 1: Inspect, don't replace.** The existing site was kept as-is. The only structural change: its `App` became `src/pages/PublicSite.jsx`, and a tiny new `App.jsx` decides: `/admin/*` → admin panel (loaded lazily, so visitors never download it), everything else → the public site.

**Phase 2: Database + backend skeleton** (`server/src/`)
1. `config/env.js` reads `.env` and **refuses to start** if `JWT_SECRET` is missing or short.
2. `config/db.js` connects to `mongodb://127.0.0.1:27017/rajesh_portfolio` with a friendly error if MongoDB is not running.
3. `models/*.js` define the 13 collections with validation, timestamps, unique constraints and indexes. Example: `Admin.email` is unique, `Project.slug` is unique, `Visit` auto-deletes old rows (privacy retention).
4. `app.js` wires security middleware; `routes/index.js` exposes `GET /api/health`.

**Phase 3: Admin authentication + dashboard**
1. `scripts/seedAdmin.js` creates the first admin (password hashed with bcrypt).
2. `controllers/authController.js` + `middleware/auth.js`: login, logout, `/me`, change password, lockout, cookie, token versioning.
3. Frontend: `context/AuthContext.jsx` asks the server "who am I?" on load; `admin/AdminApp.jsx` protects routes; `admin/AdminLayout.jsx` is the responsive sidebar; `admin/Dashboard.jsx` calls `GET /api/admin/dashboard`, where **every number is computed by MongoDB aggregations** (nothing hardcoded).

**Phase 4 (part 1): Projects CRUD**
1. `validators/project.js` (Zod) cleans and validates input; absent fields stay absent so partial updates can never wipe data.
2. `middleware/upload.js` (Multer) checks MIME type **and** the file's real bytes, then stores it under a random name.
3. `controllers/projectController.js` does create / update / publish / feature / delete (and removes files from disk).
4. `admin/ProjectsManager.jsx` + `ProjectFormModal.jsx` are the UI. `hooks/useProjects.js` makes the public site show whatever you **publish** in the admin panel.

## Testing it yourself

**Automated (needs MongoDB running; uses a separate `rajesh_portfolio_test` database and a temp uploads folder, so your data is safe):**
```powershell
cd server
npm test
```
Expected: `# tests 28` · `# pass 28` · `# fail 0`.

**Manual checklist (5 minutes):**
1. Open `/admin` → you are redirected to the login page. Try a wrong password → generic error.
2. Log in → Dashboard shows your real counts (Projects = what is in MongoDB). Check in **Compass**: `rajesh_portfolio → projects` has the same documents.
3. *Manage Projects → New project*: submit empty (field errors appear), then fill it in with a thumbnail and 2 images → toast "Project created". Look in Compass: the document exists; look in `server\uploads\projects`: the files exist with random names.
4. Toggle **Published** → refresh http://localhost:5173 → the project appears in "Featured Projects". Untoggle → it disappears.
5. Edit it (change the title only) → other fields remain. Delete it → the document **and** its image files are gone.
6. *Admin Profile → Change password* → other sessions are signed out. *Logout* → `/admin/projects` sends you to login.
7. Stop the backend → the public site still works (falls back to the static list).

## Folder structure
```
rajesh-dev-portfolio/
  src/                 React website
    pages/PublicSite.jsx   the existing portfolio (unchanged design)
    components/            public sections
    admin/                 Dashboard, ProjectsManager, ProjectFormModal, AdminLayout, Login, AdminProfile, ComingSoon, adminNav
    context/               AuthContext, ToastContext
    services/              http.js (API client), api.js (contact form transport)
    hooks/                 useProjects (public data from API), useTheme, ...
    data/                  static fallback content
  server/
    src/ config/ models/ controllers/ routes/ middleware/ validators/ utils/ scripts/ server.js app.js
    tests/api.test.js      28 integration tests
    uploads/{projects,certificates,profile,resume}/    created files (git-ignored)
    backups/  logs/  .env.example  package.json
  docs/  WINDOWS-SETUP.md  API.md  SECURITY.md
```
(`validators/` and a few small files were added to the folder layout you specified. `Analytics.jsx`, `CertificatesManager.jsx`, `FeedbackManager.jsx`, `MessagesManager.jsx`, `DatabaseManager.jsx` and `Settings.jsx` will appear in `src/admin/` in their phases.)

## Configuration
`server/.env` (see `server/.env.example`): `MONGODB_URI`, `PORT`, `JWT_SECRET`, `JWT_EXPIRES_HOURS`, `CLIENT_ORIGIN`, `UPLOAD_DIR`, `MAX_UPLOAD_MB`, `VISIT_RETENTION_DAYS`, `BCRYPT_ROUNDS`, `LOGIN_RATE_LIMIT`, `TRUST_PROXY`.
Root `.env` (frontend, optional): `VITE_API_URL` (empty in development), `VITE_CONTACT_ENDPOINT`.

## Decisions that differ slightly from the brief
* **`bcryptjs` instead of `bcrypt`.** Same bcrypt algorithm and hash format, but pure JavaScript, so it installs on Windows without build tools. Swapping to native `bcrypt` later is a one-line import change.
* **Login token in an httpOnly cookie, not `localStorage`.** Safer against XSS. This is why a CSRF header check was added.
* **Contact form and feedback form are not wired to MongoDB yet.** They are Phase 6. The contact form still works through the existing mailto / `VITE_CONTACT_ENDPOINT` route.
* **Backups use manual `mongodump`** (documented) until Phase 9 adds the panel buttons.

## Deploying the public site only (e.g. Netlify)
`npm run build` → upload `dist/`. With no backend reachable, the site automatically shows the static data from `src/data/`. Your admin panel and MongoDB stay on your laptop for now, as requested.

## Next step
Phase 4 part 2: **Certificates manager**: PDF / JPG / PNG upload, metadata, publish toggle, public section reading from MongoDB. It reuses the exact pattern of Projects, so it is a good one to study first.
