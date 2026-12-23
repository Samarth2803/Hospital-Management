<div align="center">

<img src="docs/assets/banner.svg" alt="D. Y. Patil Hospital Management System Banner" width="100%" />

<br /><br />

<p>
  <img src="https://img.shields.io/badge/React-18.3.1-0d9488?style=flat-square&logo=react&logoColor=white" alt="React 18.3.1" />
  <img src="https://img.shields.io/badge/Vite-6.1.0-059669?style=flat-square&logo=vite&logoColor=white" alt="Vite 6.1.0" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4.17-0f172a?style=flat-square&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS 3.4.17" />
  <img src="https://img.shields.io/badge/Express-4.21.2-047857?style=flat-square&logo=express&logoColor=white" alt="Express 4.21.2" />
  <img src="https://img.shields.io/badge/sql.js-1.14.2-0284c7?style=flat-square&logo=sqlite&logoColor=white" alt="sql.js 1.14.2" />
  <img src="https://img.shields.io/badge/JWT-9.0.2-1e40af?style=flat-square&logo=jsonwebtokens&logoColor=white" alt="JWT 9.0.2" />
  <img src="https://img.shields.io/badge/bcryptjs-2.4.3-334155?style=flat-square&logo=npm&logoColor=white" alt="bcryptjs 2.4.3" />
</p>

<p>
  <a href="#why-this-project">Why This Project</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#tech-stack">Tech Stack</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#environment-variables">Environment</a> ·
  <a href="#api-reference">API Reference</a> ·
  <a href="#database-schema">Database</a>
</p>

</div>

---

## Why This Project?

**Problem:** Academic and small-clinic Outpatient Department (OPD) workflows frequently suffer from fragmented appointment tracking, manual double-booking collisions, paper-only prescriptions, and complex database setups that fail during local evaluation or onboarding.

**Solution:** The **D. Y. Patil Hospital Management System** (tailored for *D. Y. Patil Medical College, Hospital & Research Centre, Kadamwadi, Kolhapur*) unifies **Admin, Doctor, and Patient** workflows inside a single full-stack web application backed by an embedded **WebAssembly SQLite (`sql.js`)** database. It enforces real-time **HTTP 409** slot conflict protection for both doctors and patients, stores structured JSON prescriptions for printable letterhead slips, and boots on any machine with zero external database servers.

---

## Key Features

<table>
<tr>
<td width="50%" valign="top">

### Administrator Portal (`/admin`)
- **Executive KPI Dashboard:** Live active doctor count, patient totals, appointment status breakdown, department inflow distribution, and estimated consultation revenue (`₹`) from completed visits.
- **Doctor Registry CRUD:** Add, edit, toggle active/inactive availability, or delete consultants with qualifications, fees, OPD chamber rooms, days, and consultation hours.
- **Patient Oversight:** Inspect registered patient demographics, blood groups, allergies, emergency contacts, and appointment totals; remove records with cascading cleanup.
- **Master OPD Schedule:** Filter hospital-wide appointments by `status`, `department_id`, `doctor_id`, or `date`.

</td>
<td width="50%" valign="top">

### Doctor Workstation (`/doctor`)
- **Today's OPD Queue:** Real-time summary (`todayCount`, `pendingCount`, `completedCount`, `totalCount`) and filterable queue sorted by date and time slot.
- **Consultation Recording:** Log clinical observations, official diagnosis, and structured medication lists inside [ConsultationModal.jsx](client/src/components/ConsultationModal.jsx); saving automatically marks the visit `completed`.
- **Status Management:** Transition assigned appointments across `pending`, `confirmed`, `completed`, and `cancelled` with optional cancellation reasons.
- **Treated Patient History:** View unique treated patients with visit counts, last visit dates, and full longitudinal visit histories across departments.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Patient Portal (`/patient`)
- **Live Slot Booking:** Browse **7 bilingual (English & Marathi)** departments and doctors, check real-time availability across **15 daily 30-minute OPD slots** (`09:00 AM–12:30 PM`, `02:00 PM–05:00 PM`), and confirm visits.
- **Appointment Tracker:** Review upcoming, pending, completed, and cancelled appointments with color-coded status badges via [StatusBadge.jsx](client/src/components/StatusBadge.jsx).
- **Printable E-Prescriptions:** Open structured JSON prescriptions formatted on D. Y. Patil Hospital letterhead inside [PrescriptionModal.jsx](client/src/components/PrescriptionModal.jsx) with one-click print/download (`window.print()`).
- **Health Card Profile:** Maintain contact info, DOB, gender, blood group, Kolhapur address/pincode, allergies, medical history, and emergency contacts.

</td>
<td width="50%" valign="top">

### Platform Security & Reliability
- **Dual-Layer RBAC:** Express `authenticate` + `authorize(...roles)` middleware verifies Bearer JWTs (`7d` expiry) and re-queries SQLite on every protected call; React's [ProtectedRoute.jsx](client/src/components/ProtectedRoute.jsx) guards client routes.
- **Double-Booking Prevention:** Server rejects any non-cancelled collision matching either `(doctor_id, appointment_date, time_slot)` or `(patient_id, appointment_date, time_slot)` with `HTTP 409 Conflict`.
- **Zero-Config Persistence:** `sql.js` persists directly to `server/data/dypatil_hospital.db` using a `100ms` debounced disk write plus an immediate `process.on('exit')` flush.
- **Salted Auth & Demo UX:** Passwords hashed with `bcryptjs` (`10` salt rounds); `/login` offers 1-click demo sign-in presets for rapid live evaluation without exposing plaintext credentials in documentation.

</td>
</tr>
</table>

---

## System Architecture

```mermaid
flowchart LR
    Browser["Web Browser"]

    subgraph Frontend["Client SPA (Vite Dev Server :5173)"]
        React["React 18.3 + Tailwind CSS 3.4"]
        Router["React Router 6.29 + ProtectedRoute"]
        Axios["Axios 1.7 (Bearer JWT Interceptor)"]
    end

    subgraph Backend["Backend API (Express 4.21 :5000)"]
        Proxy["/api Route Handlers (6 Modules)"]
        MW["auth.js (JWT + RBAC Middleware)"]
        Ctrl["Controllers (6 Modules)"]
    end

    subgraph Persistence["Embedded Storage"]
        SQL["sql.js 1.14.2 (SQLite WASM)"]
        DB[("server/data/dypatil_hospital.db")]
    end

    Browser --> React
    React --> Router --> Axios
    Axios -- "HTTP /api (Vite proxy -> :5000)" --> Proxy
    Proxy --> MW --> Ctrl
    Ctrl --> SQL
    SQL -- "100ms debounced write + exit flush" --> DB
```

### Verified Codebase & Dataset Summary

> No ML models or latency benchmarks exist in this repository. The table below records verified architectural counts and seeded dataset metrics directly from the source files.

| Metric | Value | Source |
| :--- | :--- | :--- |
| Role-Based Portals | `3` (`admin`, `doctor`, `patient`) | [client/src/App.jsx](client/src/App.jsx) |
| Client Routes | `14` (`3` public + `11` protected) | [client/src/App.jsx](client/src/App.jsx) |
| REST API Endpoints | `28` across `6` routers + `/api/health` | [server/src/index.js](server/src/index.js), [server/src/routes/](server/src/routes/) |
| SQLite Tables / Indexes | `5` tables / `3` indexes | [server/src/config/db.js](server/src/config/db.js) |
| Daily OPD Time Slots | `15` (30-min intervals) | [appointmentController.js](server/src/controllers/appointmentController.js) |
| Pre-Seeded Departments | `7` bilingual English & Marathi units | [server/src/utils/seed.js](server/src/utils/seed.js) |
| Pre-Seeded Records | `7` doctors · `7` patients · `9` appointments | [server/src/utils/seed.js](server/src/utils/seed.js) |
| E2E Verification Checks | `11` automated API workflow checks | [test_e2e.js](test_e2e.js) |

---

## Tech Stack

| Layer | Package | Version | Role |
| :--- | :--- | :--- | :--- |
| **UI Library** | `react` / `react-dom` | `^18.3.1` | Component-based SPA rendering |
| **Routing** | `react-router-dom` | `^6.29.0` | Public and role-guarded client routing |
| **Build Tool** | `vite` / `@vitejs/plugin-react` | `^6.1.0` / `^4.3.4` | Fast dev server (`:5173`), `/api` proxy, bundling |
| **Styling** | `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.17` / `^8.5.2` / `^10.4.20` | Utility-first UI with custom hospital tokens |
| **Icons & Utilities** | `lucide-react` / `clsx` / `tailwind-merge` | `^0.475.0` / `^2.1.1` / `^2.6.0` | Medical iconography and class composition |
| **HTTP Client** | `axios` | `^1.7.9` | Centralized `/api` client with JWT/401 interceptors |
| **API Framework** | `express` | `^4.21.2` | REST server (`:5000`), routing, error handling |
| **Database Engine** | `sql.js` | `^1.14.2` | Embedded SQLite via WebAssembly with disk export |
| **Auth & Security** | `jsonwebtoken` / `bcryptjs` | `^9.0.2` / `^2.4.3` | Stateless JWT (`7d`) & salted password hashing |
| **Config & CORS** | `dotenv` / `cors` | `^16.4.7` / `^2.8.5` | Env loading and cross-origin request headers |
| **Dev Tooling** | `nodemon` | `^3.1.9` | Auto-restart for backend development |

---

## Project Structure

```text
Hospital-Management/
├── client/                              # React 18 + Vite frontend (:5173)
│   ├── src/
│   │   ├── components/                  # Navbar, ProtectedRoute, StatusBadge, Modals
│   │   │   ├── ConsultationModal.jsx    # Doctor vitals, diagnosis & Rx builder
│   │   │   └── PrescriptionModal.jsx    # Printable hospital letterhead Rx slip
│   │   ├── context/AuthContext.jsx      # Auth state, login, demoLogin, logout
│   │   ├── pages/
│   │   │   ├── admin/                   # AdminDashboard, Doctor/PatientManagement, Overview
│   │   │   ├── doctor/                  # DoctorDashboard, Appointments, Patients
│   │   │   ├── patient/                 # PatientDashboard, Book, MyAppointments, Profile
│   │   │   └── LandingPage / LoginPage / RegisterPage
│   │   ├── services/api.js              # Axios instance & JWT/401 interceptors
│   │   └── App.jsx                      # 14 route definitions (3 public, 11 protected)
│   ├── tailwind.config.js               # Brand emerald & hospital teal/navy tokens
│   └── vite.config.js                   # Port 5173 & /api -> :5000 dev proxy
├── server/                              # Express 4.21 REST API (:5000)
│   └── src/
│       ├── config/db.js                 # sql.js init, 5 tables, 3 indexes, disk flush
│       ├── controllers/                 # admin, appointment, auth, department, doctor, patient
│       ├── middleware/auth.js           # authenticate & authorize(...roles) middleware
│       ├── routes/                      # 6 modular Express routers
│       ├── utils/seed.js                # Kolhapur hospital sample data seeder
│       └── index.js                     # Express bootstrap, CORS, logger, /api/health
├── docs/
│   └── assets/banner.svg                # Custom SVG hero banner
├── run-dev.js                           # Spawns server (npm start) & client (npm run dev)
├── test_e2e.js                          # 11-step automated API & workflow verification
└── package.json                         # Root scripts (install-all, seed, server, client, dev)
```

---

## Quick Start

### Prerequisites
- **Node.js** `v18+` (with `npm`; `test_e2e.js` uses global `fetch`)
- Git

### 1. Clone, Install, Seed & Run

This generates the gitignored dependencies (`node_modules/`) and embedded SQLite database (`server/data/dypatil_hospital.db`).

**Windows (PowerShell):**
```powershell
git clone https://github.com/Samarth2803/Hospital-Management.git
cd Hospital-Management
npm run install-all
npm run seed
npm run dev
```

**macOS / Linux (Bash):**
```bash
git clone https://github.com/Samarth2803/Hospital-Management.git
cd Hospital-Management
npm run install-all
npm run seed
npm run dev
```

Once running:
- **Frontend Portal:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Health Endpoint:** `http://localhost:5000/api/health`

> **Demo Access:** Running `npm run seed` prints the seeded Admin, Doctor, and Patient login credentials locally in your terminal. You can also use the **1-Click Demo Login** buttons on `http://localhost:5173/login`—no credentials are committed to this README.

### 2. Run Scripts & End-to-End Verification

| Command | Action |
| :--- | :--- |
| `npm run install-all` | Installs npm dependencies in both `server/` and `client/` |
| `npm run seed` | Resets & seeds `server/data/dypatil_hospital.db` (7 departments, 7 doctors, 7 patients, 9 appointments) |
| `npm run dev` | Starts backend (`node src/index.js`) and frontend (`vite`) concurrently via [run-dev.js](run-dev.js) |
| `npm run server` | Runs only the backend with `nodemon src/index.js` |
| `npm run client` | Runs only the Vite frontend dev server |
| `node test_e2e.js` | Runs all 11 API workflow checks against a live server on `:5000` (health, RBAC, booking, HTTP 409 conflict, consultation, cancellation) |

> **Note:** `test_e2e.js` creates live test appointments against the running SQLite file. Run `npm run seed` afterward to restore a clean demo state.

---

## Environment Variables

This repository does **not** include a `.env.example` file. The table below documents only the `process.env` keys directly referenced in the server source code (`server/src/index.js` and `server/src/middleware/auth.js`). No `.env` file is required for local development.

| Variable | File | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | `server/src/index.js` | `5000` | Port the Express HTTP server listens on |
| `JWT_SECRET` | `server/src/middleware/auth.js` | *Redacted dev fallback* | Signing secret for JWT tokens (`7d` expiry). Always override with a strong value outside local development. |

---

## Database Schema

Initialized automatically on startup by [server/src/config/db.js](server/src/config/db.js) with indexes `idx_appointments_patient`, `idx_appointments_doctor`, and `idx_appointments_date`.

```mermaid
erDiagram
    USERS ||--o| DOCTORS : "has profile"
    USERS ||--o| PATIENTS : "has profile"
    DEPARTMENTS ||--o{ DOCTORS : "employs"
    PATIENTS ||--o{ APPOINTMENTS : "books"
    DOCTORS ||--o{ APPOINTMENTS : "attends"
    DEPARTMENTS ||--o{ APPOINTMENTS : "categorizes"

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role "admin | doctor | patient"
        string phone
        datetime created_at
    }

    DEPARTMENTS {
        int id PK
        string name
        string code UK
        string description
        string icon
        string opd_floor
    }

    DOCTORS {
        int id PK
        int user_id FK
        int department_id FK
        string specialization
        string qualification
        int experience_years
        float consultation_fee
        string available_days
        string available_time_start
        string available_time_end
        string room_number
        string bio
        int is_active
    }

    PATIENTS {
        int id PK
        int user_id FK
        string dob
        string gender
        string blood_group
        string address
        string city
        string pincode
        string emergency_contact
        string allergies
        string medical_history
    }

    APPOINTMENTS {
        int id PK
        int patient_id FK
        int doctor_id FK
        int department_id FK
        string appointment_date
        string time_slot
        string reason
        string status "pending | confirmed | completed | cancelled"
        string cancellation_reason
        string doctor_notes
        string diagnosis
        text prescription "JSON medications array"
    }
```

---

## API Reference

Base URL: `http://localhost:5000/api` · Protected routes expect `Authorization: Bearer <JWT>`.

<details>
<summary><strong>Public &amp; Authentication Endpoints (8)</strong></summary>

<br />

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server status, hospital name, ISO timestamp |
| `GET` | `/api/departments` | Public | List all departments with active `doctor_count` |
| `GET` | `/api/departments/:id/doctors` | Public | List active doctors in a department |
| `GET` | `/api/appointments/slots` | Public | Slot availability (`?doctor_id=&date=`) for 15 OPD slots |
| `GET` | `/api/appointments/doctors` | Public | Directory of doctors across departments |
| `POST` | `/api/auth/login` | Public | Authenticate user; returns `token` and role `profile` |
| `POST` | `/api/auth/register` | Public | Register a new `patient` account in a transaction |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current user and role-specific profile |

</details>

<details>
<summary><strong>Appointments Endpoints (3)</strong></summary>

<br />

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/appointments` | Patient | Book an appointment (`HTTP 201`); returns `HTTP 409` on doctor/patient clash |
| `GET` | `/api/appointments/:id` | Authenticated | Fetch appointment details with doctor, patient, and department info |
| `POST` | `/api/appointments/:id/cancel` | Owner / Admin | Cancel non-completed appointment with optional `reason` |

**Sample Request — `POST /api/appointments`:**
```json
{
  "doctor_id": 2,
  "appointment_date": "2026-09-15",
  "time_slot": "02:00 PM",
  "reason": "Routine orthopedic follow-up for right knee stiffness"
}
```

</details>

<details>
<summary><strong>Admin Endpoints — <code>role: admin</code> (8)</strong></summary>

<br />

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | KPI totals, completed revenue (`₹`), `deptDistribution`, last 6 appointments |
| `GET` | `/api/admin/doctors` | Full roster of doctors with department and schedule metadata |
| `POST` | `/api/admin/doctors` | Create a new doctor user and profile in a DB transaction |
| `PUT` | `/api/admin/doctors/:id` | Update doctor details, fees, timings, room, or `is_active` |
| `DELETE` | `/api/admin/doctors/:id` | Remove doctor user record (cascades profile and appointments) |
| `GET` | `/api/admin/patients` | List patients with aggregated `total_appointments` |
| `DELETE` | `/api/admin/patients/:id` | Delete patient user record |
| `GET` | `/api/admin/appointments` | Global OPD list with `?status=&department_id=&doctor_id=&date=` |

</details>

<details>
<summary><strong>Doctor Endpoints — <code>role: doctor</code> (6)</strong></summary>

<br />

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/doctor/profile` | Logged-in doctor's chamber, schedule, and department profile |
| `GET` | `/api/doctor/appointments` | Assigned queue (`?date=&status=`) + summary counters |
| `PATCH` | `/api/doctor/appointments/:id/status` | Update status (`pending`, `confirmed`, `completed`, `cancelled`) |
| `POST` | `/api/doctor/appointments/:id/consultation` | Save `doctor_notes`, `diagnosis`, `prescription` (JSON); marks `completed` |
| `GET` | `/api/doctor/patients` | Unique treated patients with `visit_count` and `last_visit_date` |
| `GET` | `/api/doctor/patients/:patientId/history` | Full longitudinal visit history for a patient |

</details>

<details>
<summary><strong>Patient Endpoints — <code>role: patient</code> (3)</strong></summary>

<br />

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/patient/profile` | Retrieve patient health card profile |
| `PUT` | `/api/patient/profile` | Update name, phone, DOB, gender, blood group, address, allergies, history |
| `GET` | `/api/patient/appointments` | Fetch all appointments booked by the logged-in patient |

</details>

---

## Documentation & Assets

- [docs/assets/banner.svg](docs/assets/banner.svg) — Custom vector hero banner used in this README (pure static SVG, no external fonts or scripts).
- [test_e2e.js](test_e2e.js) — Executable 11-check verification script documenting core booking, conflict-prevention, consultation, and cancellation flows.

---

<div align="center">

<p>
  <strong>Built by <a href="https://github.com/Samarth2803">Samarth Powar</a></strong><br />
  <sub>D. Y. Patil Medical College, Hospital &amp; Research Centre, Kadamwadi, Kolhapur · Academic Evaluation Project</sub>
</p>

<p>
  <sub>License: No <code>LICENSE</code> file is currently included in this repository — all rights reserved by the author unless otherwise specified.</sub>
</p>

<p>
  <a href="#why-this-project">Back to Top ↑</a>
</p>

</div>
