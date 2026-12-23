# Windows 11 setup: MongoDB, Node.js and VS Code

## Quick start (after Node.js and MongoDB are installed)
```powershell
npm run install:all     # packages for website + server
npm run setup           # creates server/.env (random JWT_SECRET) and .env, then checks everything
npm run seed:admin      # once: creates the admin account from server/.env, then delete ADMIN_PASSWORD there
npm run dev:all         # starts API (5000) + website (5173) together
npm run doctor          # run any time something fails: tells you exactly what is wrong
```
No MongoDB installed? Install Docker Desktop and run `docker compose up -d` in the project folder instead.
You can start the server from any folder: it always reads `server/.env`.

Everything runs on **your laptop**. The database never leaves it (no Atlas).

## 1. Install the tools (one time)

| Tool | Where | Notes |
| --- | --- | --- |
| **Node.js LTS** (v20 or v22) | https://nodejs.org | Check: `node -v` (needs 18.18 or newer) |
| **VS Code** | https://code.visualstudio.com | Optional extension: *MongoDB for VS Code* |
| **MongoDB Community Server** | https://www.mongodb.com/try/download/community | Pick the **MSI** installer |
| **MongoDB Compass** | ticked inside the MongoDB installer | The visual database viewer |
| **MongoDB Database Tools** | https://www.mongodb.com/try/download/database-tools | Gives you `mongodump` / `mongorestore` for backups |

### Installing MongoDB Community Server
1. Run the MSI → choose **Complete**.
2. On "Service Configuration" keep **Install MongoDB as a Service** ticked (Run as *Network Service user*). MongoDB then starts automatically with Windows.
3. Keep **Install MongoDB Compass** ticked.
4. Finish.

### Check that MongoDB is running (PowerShell)
```powershell
Get-Service MongoDB          # Status should say: Running
Test-NetConnection 127.0.0.1 -Port 27017   # TcpTestSucceeded : True
```
If it is stopped: `Start-Service MongoDB` (open PowerShell **as Administrator**).

By default MongoDB listens only on `127.0.0.1` (your own laptop), so nothing on your network can reach it. Leave it that way.

### Look at the database with Compass
Open Compass → connect to `mongodb://127.0.0.1:27017`.
After you run the backend once, a database called **rajesh_portfolio** appears with the 13 collections:
`admins projects certificates personalinfo skills education experience achievements feedback messages visits resumes settings`.

### Add the Database Tools to PATH
The tools install to something like `C:\Program Files\MongoDB\Tools\100\bin`. Add that folder to your PATH (Start → "Edit environment variables for your account" → Path → New), then open a **new** PowerShell and check:
```powershell
mongodump --version
```

## 2. Get the project running

Open the project folder in VS Code (`File → Open Folder`), then open the built-in terminal (`` Ctrl+` ``). It is PowerShell on Windows 11.

```powershell
# 1) Install packages for the website AND the server
npm run install:all

# 2) Create your private settings file for the server
cd server
Copy-Item .env.example .env
code .env                     # opens it in VS Code
```

In `server/.env` fill in:
```
JWT_SECRET=<paste a long random value, see below>
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<12+ chars with lower + UPPER + number>
```
Generate the secret:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

```powershell
# 3) Create your admin account (password is hashed with bcrypt, never stored as text)
npm run seed:admin
#    → now DELETE the ADMIN_PASSWORD line from .env

# 4) (Optional) copy EventMate + WorkSphere from the website's data file into MongoDB as published projects
npm run seed:projects

# 5) Start the backend (leave this terminal open)
npm run dev
#    → API running → http://localhost:5000/api/health
```

Open a **second** terminal (`` Ctrl+Shift+` ``):
```powershell
cd ..            # back to the project root (if you are still in /server)
npm run dev      # website on http://localhost:5173
```

* Public site: http://localhost:5173
* Admin panel: http://localhost:5173/admin

### Troubleshooting
| Problem | Fix |
| --- | --- |
| `running scripts is disabled on this system` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` then reopen the terminal |
| `Could not connect to MongoDB at mongodb://127.0.0.1:27017/...` | MongoDB service is not running → `Start-Service MongoDB` (Administrator PowerShell) |
| `Configuration problem: JWT_SECRET is missing` | Fill in `JWT_SECRET` in `server/.env` |
| `EADDRINUSE` or `EACCES` while binding port 5000 | Another app may own the port. Check with `Get-NetTCPConnection -LocalPort 5000`. Set `PORT=5001` in `server/.env` and `VITE_API_PROXY_TARGET=http://127.0.0.1:5001` in the project-root `.env`, then restart both servers. Do not stop an unfamiliar process using the port. |
| Login page says "Cannot reach the server" | The backend terminal is not running (`cd server; npm run dev`) |
| Public site shows the old static projects | The backend is not running, so the site falls back to `src/data/projects.js` (by design) |
| Compass cannot connect | Use `127.0.0.1`, not `localhost` (Windows can resolve `localhost` to IPv6) |

## 3. Backup and restore (manual for now)

> The in-panel backup buttons arrive in **Phase 9**. Until then these two commands do the same job and are safe to use today. Run them in PowerShell from the project root.

**Back up** the database:
```powershell
$stamp = Get-Date -Format "yyyy-MM-dd_HH-mm"
mongodump --uri="mongodb://127.0.0.1:27017/rajesh_portfolio" --out="server\backups\$stamp"
```
**Back up the uploaded files** (project images etc.):
```powershell
Copy-Item server\uploads "server\backups\$stamp-uploads" -Recurse
```
**Restore** a backup (this REPLACES the current data, so double check the folder name):
```powershell
mongorestore --uri="mongodb://127.0.0.1:27017" --nsInclude="rajesh_portfolio.*" --drop "server\backups\2026-11-12_18-30"
```
Keep a copy of `server\backups` somewhere else (USB drive or cloud drive). A backup on the same laptop does not protect you if the laptop dies.
