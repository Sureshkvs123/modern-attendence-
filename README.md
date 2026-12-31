<div align="center">

<img src="frontend/public/worktrack-logo.png" alt="WorkTrack Logo" width="110" />

# WorkTrack

### Modern Real-Time Workforce Attendance & Team Management Platform

*Built for site administrators and field team heads — mobile-first, 5-language, real-time synced, and backed by crash-safe permanent storage with Excel & WhatsApp PNG reporting.*

[![React](https://img.shields.io/badge/React-18-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-141417?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL_Permanent-0273A8?style=for-the-badge&logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)

[Features](#-key-features) • [Architecture](#-system-architecture) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [API Reference](#-api-overview) • [Deployment](#-production--client-handoff)

</div>

---

## Overview

**WorkTrack** streamlines daily team-wise workforce attendance for construction and field operations. Instead of paper registers or messy chat threads, **Team Heads** open their mobile-friendly portal, tap how many crew members worked **Full Day** and **Half Day**, and press a single **Update** button.

Every update syncs instantaneously to the **Admin Portal** over authenticated Server-Sent Events, updates permanent daily records in **SQLite**, maintains automatic daily backups, exports clean **Excel (`.xlsx`)** workbooks, and renders crisp **2× HD PNG attendance cards** ready to share directly to WhatsApp.

---

## Key Features

| Capability | Highlights |
| :--- | :--- |
| **Dual Full Day + Half Day Entry** | Record both **Full Day** and **Half Day** workers for the same team on the same day using large, tactile 1-tap number keypads with live **Present** & **Absent** tracking and animated `✓` confirmation. |
| **Real-Time Live Sync** | Authenticated Server-Sent Events (`GET /api/events`) push every Team Head update directly to open Admin screens in real time without manual refresh. |
| **5-Language Full Interface** | Switch the entire application — navigation, dates, calendar weekdays, forms, dialogs, WhatsApp text, and exported PNG reports — between **English**, **தமிழ் (Tamil)**, **हिन्दी (Hindi)**, **മലയാളം (Malayalam)**, and **తెలుగు (Telugu)**. |
| **Mobile + Desktop Unified UX** | Crafted for field Team Heads on phones (sticky one-thumb Update button, zero horizontal table scrolling, `Large A+` readable text mode, pinch-zoom friendly) and crisp on laptops/desktops. |
| **WhatsApp 2× PNG Report Card** | Generates a high-DPI (`1200px` wide) PNG attendance image displaying **only teams marked on that date** (`Team · Full Day · Half Day · Present` — zero worker names, zero contact numbers, zero `Absent` column on public shares). |
| **Permanent Storage & Excel Backup** | Crash-safe SQLite (`WAL` + `synchronous = FULL`), automatic daily rolling disk backups, **1-click Excel (`.xlsx`) backup download** (`Daily Attendance`, `Teams & Groups`, `Team Heads` sheets), and atomic **Restore from Excel/Disk**. |
| **Automatic New-Day Reset** | At midnight or when a tab wakes up the next morning, today's view automatically rolls over to a fresh unmarked (`0`) state while keeping all Teams, Team Heads, and historical days safely stored. |
| **Simple Role Access (No Email Needed)** | Opens directly without a password locally (`AUTH_REQUIRED=false`). When deployed (`AUTH_REQUIRED=true` or `NODE_ENV=production`), protects Admin & Team Head portals with a simple common **Username + Password** editable anytime in Settings. |

---

## System Architecture

```mermaid
flowchart LR
    subgraph Devices["Field & Office Devices"]
        TH["Team Head Mobile Portal<br/>(1-Tap Full/Half Day)"]
        AD["Admin Portal<br/>(Laptop / Mobile)"]
    end

    subgraph Frontend["Frontend (React + TypeScript + Vite)"]
        UI["5-Language Responsive UI<br/>+ 2x PNG Report Generator"]
        SSE_C["Live Updates Hook<br/>(Authenticated SSE)"]
    end

    subgraph Backend["Backend (Node.js + Express + TypeScript)"]
        API["REST API + Zod Validation<br/>+ HS256 JWT / scrypt Auth"]
        SSE_S["SSE Event Broadcaster<br/>(/api/events)"]
        XL["ExcelJS (.xlsx)<br/>Backup & Restore Engine"]
    end

    subgraph Storage["Permanent Disk Storage"]
        DB[("SQLite Database<br/>WAL + synchronous=FULL")]
        BK["Automatic Daily Backups<br/>(backend/data/backups/)"]
    end

    TH --> UI
    AD --> UI
    UI <--> API
    SSE_S --> SSE_C
    SSE_C --> UI
    API --> SSE_S
    API <--> DB
    API <--> XL
    XL <--> DB
    DB --> BK
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS, React Router v6, Lucide React, `html-to-image` |
| **Backend** | Node.js 22+ (built-in `node:sqlite`), Express 4, TypeScript, Zod, Helmet, CORS, `express-rate-limit`, ExcelJS |
| **Database & Durability** | Persistent SQLite (`PRAGMA journal_mode = WAL`, `PRAGMA synchronous = FULL`), atomic transactions, rolling daily disk snapshots |
| **Security & Privacy** | `scrypt` password hashing, HS256 JWT session tokens, strict Team Head team-scope isolation, zero individual worker names or Team Head contact numbers stored/displayed |

---

## Repository Structure

```text
worktrack/
├── package.json                  # Root monorepo helper scripts
├── backend/
│   ├── .env.example              # Backend environment template
│   ├── src/
│   │   ├── app.ts                # Express app, CORS, Helmet, SSE & SPA serving
│   │   ├── index.ts              # Server entrypoint & graceful WAL shutdown
│   │   ├── config/env.ts         # Zod-validated environment configuration
│   │   ├── db/database.ts        # SQLite schema, safe migrations & transactions
│   │   ├── middleware/           # JWT/role guards, rate limiters, error handler
│   │   ├── routes/
│   │   │   ├── auth.ts           # Passwordless local entry & production login
│   │   │   ├── admin.ts          # Dashboard, records, CRUD, reports, storage & Excel
│   │   │   └── head.ts           # Team-scoped Team Head dashboard & attendance
│   │   ├── lib/
│   │   │   ├── storage.ts        # Permanent storage stats, backups, restore & reset
│   │   │   ├── excelBackup.ts    # Styled multi-sheet .xlsx generator & parser
│   │   │   ├── metrics.ts        # Attendance aggregation & dual Full/Half day math
│   │   │   ├── liveEvents.ts     # Server-Sent Events registry & broadcaster
│   │   │   └── validation.ts     # Strict Zod request schemas
│   │   └── __tests__/core.test.ts# End-to-end SQLite & Excel test suite
└── frontend/
    ├── .env.example              # Frontend environment template
    ├── public/                   # Brand emblem & favicon assets
    └── src/
        ├── contexts/             # AuthContext & 5-language LanguageContext
        ├── hooks/                # useLiveUpdates (SSE) & useAutoDailyRollover
        ├── lib/                  # API client, localized date/WhatsApp formatters, i18n
        ├── components/           # Layouts, 3D logo showcase, DualAttendancePicker, PngReportCard
        └── pages/
            ├── LoginPage.tsx     # Portal switcher (local) / Common login (production)
            ├── admin/            # Overview, Mark Attendance, Daily History, Teams, Heads, Reports, Settings
            └── head/             # Team Head attendance portal & direct link entry
```

---

## Quick Start

### Prerequisites
- **Node.js `22.5+`** (required for built-in `node:sqlite`)
- **npm `10+`**

### 1. Clone & Install
```bash
git clone https://github.com/Sureshkvs123/modern-attendence-.git
cd modern-attendence-
npm run install:all
```

### 2. Run in Development
Open two terminals from the repository root:

```bash
# Terminal 1 — Backend API + SQLite (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Frontend React App (http://localhost:5173)
npm run dev:frontend
```

- **Laptop:** `http://localhost:5173/`
- **Mobile on same Wi-Fi:** `http://<your-local-ip>:5173/` *(Vite prints the exact Network URL on startup; the frontend automatically connects to `:4000/api` on the same LAN host).*

---

## Environment Configuration

The app runs out of the box locally with zero manual setup. To customize or deploy to production, copy `backend/.env.example` to `backend/.env`:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `4000` | Backend HTTP port |
| `NODE_ENV` | `development` | Set to `production` when deploying (serves built `frontend/dist` automatically) |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowed frontend origins |
| `APP_TIMEZONE` | `Asia/Kolkata` | Server timezone used for daily attendance dates and timestamps |
| `DATABASE_PATH` | `./data/worktrack.db` | Path to the persistent SQLite database file |
| `AUTH_REQUIRED` | `false` *(dev)* / `true` *(prod)* | `false` opens automatically locally; `true` enforces the common Username + Password login |
| `DEFAULT_PORTAL_USERNAME` | `admin` | Initial common login username (editable anytime in **Settings**) |
| `DEFAULT_PORTAL_PASSWORD` | `work123` | Initial common login password (editable anytime in **Settings**) |
| `JWT_SECRET` | *(dev default)* | Strong 32+ char random secret for signing JWT sessions in production |
| `JWT_EXPIRES_HOURS` | `168` | Session token lifetime in hours (7 days) |

---

## API Overview

| Group | Method & Route | Description |
| :--- | :--- | :--- |
| **Health & Real-Time** | `GET /api/health` | Service status, SQLite check, auth mode & timezone |
| | `GET /api/events?token=<jwt>` | Authenticated Server-Sent Events live sync stream |
| **Auth** | `GET /api/auth/config` | Auth enforcement status & registered Team Heads list |
| | `POST /api/auth/login` | Common Username + Password login for Admin or Team Head |
| | `POST /api/auth/enter` | Direct passwordless entry (enabled only when `AUTH_REQUIRED=false`) |
| **Admin Portal** | `GET /api/admin/dashboard` | Date-scoped team cards, Present/Absent counts & today's updates |
| | `POST /api/admin/attendance` | Mark or update a team's Full Day, Half Day & Absent counts |
| | `GET /api/admin/records` | Filterable historical attendance log (Date, Time, Full, Half, Present, Absent) |
| | `CRUD /api/admin/departments`, `/teams`, `/heads` | Manage Groups, Teams & Team Heads |
| | `GET /api/admin/reports/daily` | Marked-teams-only payload for 2× PNG report & WhatsApp sharing |
| | `GET/PATCH /api/admin/settings` & `PATCH /api/admin/credentials` | Manage site defaults & common Username/Password |
| **Storage & Excel** | `GET /api/admin/storage` | Live database stats, file size, date range & disk backups |
| | `GET /api/admin/storage/export-excel` | Download formatted multi-sheet Excel backup (`.xlsx`) |
| | `POST /api/admin/storage/backup` | Flush WAL & save a manual permanent backup to disk |
| | `POST /api/admin/storage/restore` | Atomically restore from `.xlsx` upload or saved disk backup |
| | `POST /api/admin/storage/reset` | Workspace reset (`heads_only`, `keep_backup`, or `all`) |
| **Team Head Portal** | `GET /api/head/dashboard`, `GET /api/head/history`, `POST /api/head/attendance` | Strictly isolated to the signed-in Team Head's assigned team(s) |

---

## Testing & Production Build

```bash
# Type-check both backend and frontend
npm run typecheck

# Run full SQLite end-to-end backend test suite (auth, sync, rollover, Excel export/restore)
npm run test:backend

# Build production bundles for backend & frontend
npm run build
```

---

## Production & Client Handoff

1. **Deploy Cleanly:** `.gitignore` excludes local databases (`backend/data/*.db`) and disk backups (`backend/data/backups/`), ensuring every fresh deployment boots with a spotless empty database.
2. **Enable Production Login:** Set `NODE_ENV=production` (or `AUTH_REQUIRED=true`) and a strong `JWT_SECRET` in `backend/.env`. Admin & Team Heads sign in with the common username/password (`admin` / `work123`, changeable anytime inside **Settings → Portal Login**).
3. **Reset After a Client Demo:** Inside **Settings → Permanent Data Storage**, choose from 3 built-in cleanup controls:
   - **Clear Team Heads Only** — re-create Team Heads fresh while keeping all Teams and Attendance untouched.
   - **Reset Teams & Heads (Keep Backup)** — saves a permanent safety backup first before resetting.
   - **Fresh Start (Clear All Data)** — wipes all demo data and test backups for a 100% blank client workspace.

---

<div align="center">

Built with precision for reliable daily workforce operations.

</div>
