<div align="center">

<a href="https://github.com/Sureshkvs123/modern-attendence-">
  <img src="docs/assets/hero-3d-banner.svg" alt="WorkTrack 3D Animated Banner" width="100%" />
</a>

<br />

[![React](https://img.shields.io/badge/React-18-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-0F172A?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL_Vault-0273A8?style=for-the-badge&logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![ExcelJS](https://img.shields.io/badge/ExcelJS-.xlsx_Backup-1D6F42?style=for-the-badge&logo=microsoftexcel&logoColor=white)](https://github.com/exceljs/exceljs)

<br />

**[Highlights](#core-highlights)** &nbsp;·&nbsp; **[3D Architecture](#3d-system-architecture)** &nbsp;·&nbsp; **[5 Languages](#multilingual-experience)** &nbsp;·&nbsp; **[Quick Start](#quick-start)** &nbsp;·&nbsp; **[API](#api-reference)** &nbsp;·&nbsp; **[Deployment](#production--client-handoff)**

</div>

<img src="docs/assets/divider-glow.svg" width="100%" alt="" />

## Core Highlights

<table>
  <tr>
    <td width="33.3%" valign="top">
      <h3>1-Tap Full &amp; Half Day</h3>
      <p>Large tactile 3D number keypads let field Team Heads record <strong>both Full Day and Half Day</strong> workers on the same day with live <strong>Present</strong> &amp; <strong>Absent</strong> counts and an animated <code>✓</code> confirmation.</p>
    </td>
    <td width="33.3%" valign="top">
      <h3>Live Real-Time Sync</h3>
      <p>Authenticated Server-Sent Events (<code>/api/events</code>) stream every Team Head update straight to the Admin Overview, Daily History, and Report preview in real time with zero manual refresh.</p>
    </td>
    <td width="33.3%" valign="top">
      <h3>Permanent SQLite + Excel</h3>
      <p>Crash-safe SQLite (<code>WAL</code> + <code>synchronous=FULL</code>) with automatic daily disk backups, formatted multi-sheet <strong>Excel (.xlsx)</strong> downloads, and 1-click atomic restore.</p>
    </td>
  </tr>
  <tr>
    <td width="33.3%" valign="top">
      <h3>WhatsApp 2× HD PNG</h3>
      <p>Generates a crisp <code>1200px</code> daily attendance photo showing <strong>only marked teams</strong> (<code>Team · Full Day · Half Day · Present</code>) — no worker names, no contact numbers, and no <code>Absent</code> column on public shares.</p>
    </td>
    <td width="33.3%" valign="top">
      <h3>Automatic Midnight Reset</h3>
      <p>Every new morning rolls over cleanly to <code>0 / Not Marked</code> while permanently keeping all <strong>Teams, Groups, Team Heads</strong>, and historical records intact in SQLite &amp; Excel backups.</p>
    </td>
    <td width="33.3%" valign="top">
      <h3>Mobile + Laptop Unified</h3>
      <p>Built for one-thumb mobile operation (sticky Update bar, zero horizontal table scrolling, pinch-zoom &amp; <code>Large A+</code> text mode) while matching the sharp desktop SaaS dashboard.</p>
    </td>
  </tr>
</table>

<img src="docs/assets/divider-glow.svg" width="100%" alt="" />

## 3D System Architecture

<div align="center">
  <img src="docs/assets/architecture-3d.svg" alt="WorkTrack 3D Real-Time Architecture" width="100%" />
</div>

<br />

## Multilingual Experience

Switch the **entire interface** — navigation, dates, calendar weekdays, forms, confirmations, WhatsApp text, and exported 2× PNG cards — in a single tap:

<div align="center">

| English | தமிழ் (Tamil) | हिन्दी (Hindi) | മലയാളം (Malayalam) | తెలుగు (Telugu) |
| :---: | :---: | :---: | :---: | :---: |
| `EN` | `தமிழ்` | `हिन्दी` | `മലയാളം` | `తెలుగు` |

</div>

<img src="docs/assets/divider-glow.svg" width="100%" alt="" />

## Quick Start

### Prerequisites
- **Node.js `22.5+`** *(uses built-in `node:sqlite`)*
- **npm `10+`**

### 1. Clone & Install
```bash
git clone https://github.com/Sureshkvs123/modern-attendence-.git
cd modern-attendence-
npm run install:all
```

### 2. Run Locally (Zero Setup Required)
Open two terminals from the project root:

```bash
# Terminal 1 — Backend API + Permanent SQLite (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Frontend React + Vite (http://localhost:5173)
npm run dev:frontend
```

| Device | URL |
| :--- | :--- |
| **Laptop / Desktop** | `http://localhost:5173/` |
| **Mobile Phone (Same Wi-Fi)** | `http://<your-local-ip>:5173/` *(printed by Vite on startup)* |

---

## Configuration

Copy `backend/.env.example` to `backend/.env` when customizing or deploying to production:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `4000` | Backend HTTP port |
| `NODE_ENV` | `development` | Set to `production` when deploying (auto-serves `frontend/dist`) |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `APP_TIMEZONE` | `Asia/Kolkata` | Server timezone for attendance dates & timestamps |
| `DATABASE_PATH` | `./data/worktrack.db` | Persistent SQLite database path |
| `AUTH_REQUIRED` | `false` *(dev)* / `true` *(prod)* | `false` opens automatically locally; `true` enables common Username + Password login |
| `DEFAULT_PORTAL_USERNAME` | `admin` | Initial common login username (editable anytime in **Settings**) |
| `DEFAULT_PORTAL_PASSWORD` | `work123` | Initial common login password (editable anytime in **Settings**) |
| `JWT_SECRET` | *(dev fallback)* | Strong 32+ char secret for production JWT signing |

---

## API Reference

<details>
<summary><strong>Click to expand all REST &amp; Real-Time SSE Endpoints</strong></summary>

<br />

| Module | Endpoint | Description |
| :--- | :--- | :--- |
| **Health & Live Sync** | `GET /api/health` | API health, SQLite status, auth mode & timezone |
| | `GET /api/events?token=<jwt>` | Authenticated Server-Sent Events live stream |
| **Authentication** | `GET /api/auth/config` | Auth enforcement flag & Team Head selector list |
| | `POST /api/auth/login` | Common Username + Password login (Admin or Team Head) |
| | `POST /api/auth/enter` | Direct passwordless entry (only when `AUTH_REQUIRED=false`) |
| **Admin Portal** | `GET /api/admin/dashboard` | Date-scoped team cards, Present/Absent counts & live updates |
| | `POST /api/admin/attendance` | Save or update Full Day, Half Day & Absent counts |
| | `GET /api/admin/records` | Filterable historical attendance records with exact Date & Time |
| | `CRUD /api/admin/departments`, `/teams`, `/heads` | Manage Groups, Teams & Team Heads |
| | `GET /api/admin/reports/daily` | Marked-teams-only payload for 2× PNG card & WhatsApp share |
| | `GET/PATCH /api/admin/settings` & `PATCH /api/admin/credentials` | Site defaults & editable common Username/Password |
| **Storage & Excel** | `GET /api/admin/storage` | Live database metrics, file size, date span & disk backups |
| | `GET /api/admin/storage/export-excel` | Download formatted 3-sheet `.xlsx` Excel backup |
| | `POST /api/admin/storage/backup` | Flush WAL & save a permanent snapshot to disk |
| | `POST /api/admin/storage/restore` | Restore atomically from `.xlsx` upload or saved disk backup |
| | `POST /api/admin/storage/reset` | Flexible reset (`heads_only`, `keep_backup`, or `all`) |
| **Team Head Portal** | `GET /api/head/dashboard`, `GET /api/head/history`, `POST /api/head/attendance` | Strictly isolated to assigned team(s) |

</details>

<details>
<summary><strong>Click to expand Repository Structure</strong></summary>

```text
modern-attendence-/
├── docs/assets/                  # 3D animated SVG README visuals
├── backend/
│   ├── src/
│   │   ├── app.ts                # Express server, CORS, Helmet, SSE & SPA static hosting
│   │   ├── index.ts              # Entrypoint & graceful WAL checkpoint shutdown
│   │   ├── db/database.ts        # SQLite WAL schema, safe migrations & transactions
│   │   ├── routes/               # auth.ts, admin.ts, head.ts
│   │   ├── lib/                  # storage.ts, excelBackup.ts, metrics.ts, liveEvents.ts
│   │   └── __tests__/core.test.ts# Full end-to-end SQLite & Excel test suite
└── frontend/
    ├── public/                   # WorkTrack House+Handshake logo & favicon
    └── src/
        ├── contexts/             # AuthContext & 5-language LanguageContext
        ├── hooks/                # useLiveUpdates (SSE) & useAutoDailyRollover
        ├── components/           # AdminLayout, HeadLayout, DualAttendancePicker, PngReportCard, Logo3DShowcase
        └── pages/                # LoginPage, admin/*, head/*
```

</details>

---

## Testing & Production Build

```bash
# Type-check both backend and frontend
npm run typecheck

# Run SQLite end-to-end test suite (auth, sync, midnight rollover, Excel export/restore)
npm run test:backend

# Build production bundles
npm run build
```

---

## Production & Client Handoff

1. **Zero Test Data Leaks:** `.gitignore` automatically excludes `backend/data/*.db` and `backend/data/backups/`, so every new deployment starts cleanly.
2. **Production Lock (No Email Needed):** Set `NODE_ENV=production` (or `AUTH_REQUIRED=true`) with a strong `JWT_SECRET`. Admin and Team Heads sign in using the simple common Username + Password (`admin` / `work123`, editable anytime under **Settings → Portal Login**).
3. **1-Click Post-Demo Cleanup:** Under **Settings → Permanent Data Storage**, choose:
   - **Clear Team Heads Only** — rebuild Team Heads from scratch while keeping all Teams and Attendance 100% intact.
   - **Reset Teams & Heads (Keep Backup)** — saves a permanent backup first, then resets cleanly.
   - **Fresh Start (Clear All Data)** — wipes all demo teams, attendance, and test backups for a spotless handoff.

<img src="docs/assets/divider-glow.svg" width="100%" alt="" />

<div align="center">
  <sub><strong>WorkTrack</strong> · Engineered for fast, reliable daily workforce attendance on mobile &amp; desktop.</sub>
</div>
