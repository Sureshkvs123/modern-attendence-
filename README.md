# WorkTrack — Workforce Attendance Management System

Production full-stack web application for **Admin** and **Team Heads** to record daily team-wise workforce attendance (Full Day + Half Day), sync updates in real time, share clean 2× PNG attendance reports on WhatsApp, and permanently store & export daily records in Excel (`.xlsx`).

## Core Features
- **Common Simple Login (Admin & Team Head Only — No Email/Gmail):**
  - Default login: Username `admin`, Password `work123`.
  - Both Username and Password can be changed anytime inside **Settings → Portal Login** and are stored permanently in SQLite.
- **Full 5-Language Support:** Instant full-site switching between **English**, **தமிழ் (Tamil)**, **हिन्दी (Hindi)**, **മലയാളം (Malayalam)**, and **తెలుగు (Telugu)**—including dates, calendar weekdays, forms, and exported PNG reports.
- **Dual Full Day + Half Day Marking:** Large 1-tap number keypads with animated `✓` confirmation and live real-time sync from Team Heads to the Admin Portal via authenticated Server-Sent Events (`/api/events`).
- **Automatic Daily Reset + Permanent Storage:**
  - Every new day (midnight / next morning) starts completely fresh (`Not Marked` / `0`) while all **Teams, Groups, and Team Heads** stay permanently saved.
  - All past attendance records (Date, exact Time, Full Day, Half Day, Present, Absent) remain permanently saved in crash-safe SQLite (`backend/data/worktrack.db`) with automatic daily backups (`backend/data/backups/`).
- **Excel (`.xlsx`) Backup & Restore:** Download a formatted multi-sheet Excel workbook (`Daily Attendance`, `Teams & Groups`, `Team Heads`) from **Settings → Permanent Data Storage**, or restore from a saved backup anytime.
- **Clean WhatsApp PNG Report:** Shows only teams that marked attendance on the selected date (`Team | Full Day | Half Day | Present` — no `Total Present`, no `Absent`, no contacts, no worker names).

## Quick Start

### 1. Install Dependencies
```powershell
npm run install:all
```

### 2. Run in Development
Open two terminals:
```powershell
# Terminal 1 — Express API + SQLite (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Vite React App (http://localhost:5173)
npm run dev:frontend
```

### 3. Production Build
```powershell
npm run build
```

### 4. Client Handoff — How to Deliver a 100% Fresh Empty Dashboard
1. Open **Settings → Permanent Data Storage** and click **Fresh Start (Clear All Data)** to wipe all test teams, groups, team heads, attendance records, and test backups (keeps login `admin` / `work123` intact).
2. If deploying via Git, `.gitignore` already excludes `backend/data/*.db` and `backend/data/backups/`, so a fresh deployment automatically boots with a clean empty database.
3. On Day 1, the client logs in with `admin` / `work123` and follows the built-in 3-step welcome cards:
   - **Step 1:** Create Groups & Teams under **Teams & Groups**.
   - **Step 2:** Register Team Heads under **Team Heads** and share their personal link on WhatsApp.
   - **Step 3:** Mark daily attendance (Full Day / Half Day) and share the daily PNG report on WhatsApp.

### 5. Verify Types & Tests
```powershell
npm run typecheck
npm run test:backend
```
