# 🏥 D. Y. Patil Hospital Management System (Kolhapur)
> **Final Year Project** • Developed for **D. Y. Patil Medical College, Hospital & Research Centre, Kadamwadi, Kolhapur**  
> *Affiliated with D. Y. Patil Education Society (Deemed to be University), Kolhapur, Maharashtra 416003*

---

## 🌟 Project Overview
The **D. Y. Patil Hospital Management System** is a modern, full-stack digital healthcare and OPD management platform. It provides dedicated, role-based workflows for **Hospital Administrators**, **Specialist Doctors**, and **Patients/Users**, tailored specifically to clinical workflows in Kolhapur and Western Maharashtra.

Key capabilities:
- **Zero External Server Dependency**: Built with an embedded, zero-configuration SQLite WebAssembly database engine (`sql.js`), saving directly to disk (`server/data/dypatil_hospital.db`).
- **1-Click Demo Logins**: Instant login buttons for Admin, Doctors across specialties, and Patients for swift presentation and viva demonstration.
- **Appointment Conflict Protection**: Prevents double-booking and time-slot collisions for doctors and patients in real-time.
- **Clinical Prescriptions**: Official, printable prescription slips formatted with D. Y. Patil Hospital letterhead, doctor credentials, clinical observations, diagnosis, and structured medication timings.
- **Admin Insights & Billing Analytics**: Real-time KPI statistics tracking total patients, active faculty, OPD volume, and consultation revenues.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React 18 + Vite** | High-performance Single Page Application (SPA) |
| **Styling** | **Tailwind CSS** | Clean medical aesthetic (Teal & Emerald theme) |
| **Icons** | **Lucide React** | Modern, accessible SVG medical iconography |
| **HTTP Client** | **Axios** | Interceptors for JWT auth token management |
| **Backend** | **Node.js + Express.js** | RESTful API with modular route & controller architecture |
| **Authentication** | **JWT + Bcrypt.js** | Secure token-based auth with salted password hashing |
| **Database** | **SQLite (`sql.js`)** | Zero-configuration, ACID-compliant database with disk persistence |

---

## 🔑 Pre-Seeded Demo Credentials

You can log in manually using the credentials below, or simply click the **1-Click Demo Login** buttons on the login screen (`/login`):

| Role | Name & Department | Email | Password | Location / Room |
| :--- | :--- | :--- | :--- | :--- |
| **🛡️ Admin** | Medical Superintendent | `admin@hospital.com` | `admin123` | Superintendent Office |
| **👨‍⚕️ Doctor** | Dr. Ravindra V. Patil *(Cardiology)* | `dr.patil@hospital.com` | `doctor123` | OPD-102 (Super Specialty) |
| **👨‍⚕️ Doctor** | Dr. Suresh A. Kulkarni *(Orthopedics)* | `dr.kulkarni@hospital.com` | `doctor123` | OPD-114 (1st Floor) |
| **👨‍⚕️ Doctor** | Dr. Sunita M. Deshmukh *(Pediatrics)* | `dr.deshmukh@hospital.com` | `doctor123` | OPD-305 (Mother & Child) |
| **👨‍⚕️ Doctor** | Dr. Mahesh S. Jadhav *(Neurology)* | `dr.jadhav@hospital.com` | `doctor123` | OPD-208 (2nd Floor) |
| **👨‍⚕️ Doctor** | Dr. Anand B. Joshi *(General Medicine)* | `dr.joshi@hospital.com` | `doctor123` | OPD-108 (1st Floor) |
| **🧑 Patient** | Sachin Ramesh Kadam | `patient@hospital.com` | `patient123` | 5th Lane, Rajarampuri, Kolhapur |

---

## 🏛️ System Features by Role

### 1. 🛡️ Administrator Portal (`/admin`)
- **Executive KPI Dashboard**: Total active doctors, registered patients, total appointments, completed visits, and total consultation revenue (₹).
- **OPD Inflow Analytics**: Department-wise patient volume distribution and status breakdown (Confirmed, Completed, Pending, Cancelled).
- **Doctor Registry Management (CRUD)**:
  - Add new doctors with department, qualifications (MBBS, MD, MS, DM), consultation fees, chamber room, and OPD timings.
  - Edit consulting hours, fees, or toggle active/on-leave status.
  - Permanently remove doctor records.
- **Patient Registry Oversight**: Search and view all registered patients across Kolhapur localities (Rajarampuri, Tarabai Park, Shahupuri, Rankala), emergency contacts, blood groups, and medical histories.
- **Master OPD Schedule**: Filterable log of all hospital appointments with doctor, patient, date, and status filters.

### 2. 👨‍⚕️ Doctor Portal (`/doctor`)
- **Today's OPD Queue**: Real-time queue of scheduled patients for the current day.
- **Patient Clinical Evaluation**:
  - Review patient complaint, medical history, blood group, and known drug allergies.
  - Record vital signs (BP, Pulse, physical findings) and clinical notes.
  - Record official **Clinical Diagnosis** (e.g., *Stage 1 Essential Hypertension*).
  - Prescribe medicines with dosage, timing (Before/After Meals), and treatment duration.
  - One-click completion that generates the official prescription.
- **My Schedule**: Comprehensive filter for Upcoming, Today, and Past appointments.
- **Treated Patient Records**: Longitudinal clinical history of all patients treated by the doctor.

### 3. 🧑 Patient / User Portal (`/patient`)
- **Interactive OPD Booking**:
  - Select clinical department -> choose specialist doctor.
  - Live 30-minute time-slot availability check (automatically greys out already-booked slots to prevent double-booking).
  - Enter chief symptoms / complaint and confirm visit.
- **My Appointments Tracker**:
  - Status badges (`Confirmed`, `Pending`, `Completed`, `Cancelled`).
  - Cancel upcoming visits with a documented cancellation reason.
- **Official Digital Prescription**:
  - View and print official prescription slips on D. Y. Patil Hospital letterhead with doctor's digital seal.
- **Medical Health Card / Profile**:
  - Manage blood group, emergency contact, drug allergies, chronic ailments, and residential address in Kolhapur.

---

## 🚀 How to Run the Project

### Prerequisites
- Node.js (v18, v20, v22, or v24)
- Web browser (Chrome, Edge, Firefox, Safari)

### Quick Start (Single Command)
Open a terminal in the project directory:

```bash
# Start both Backend and Frontend concurrently
npm run dev
```

- **Frontend Portal**: Open [http://localhost:5173](http://localhost:5173) in your browser.
- **Backend API**: Running at [http://localhost:5000](http://localhost:5000).

### Additional Scripts
```bash
# Re-seed the database with realistic Kolhapur data
npm run seed

# Run automated end-to-end verification test suite
node test_e2e.js
```

---

## 🗄️ Database Architecture (Relational SQLite)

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
        string email
        string password_hash
        string role "admin | doctor | patient"
        string phone
        datetime created_at
    }

    DEPARTMENTS {
        int id PK
        string name
        string code
        string description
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

## 📡 REST API Documentation

### Authentication & Profiles
- `POST /api/auth/login`: Authenticate with email and password, returns JWT token and role profile.
- `POST /api/auth/register`: Register new patient with medical demographics.
- `GET /api/auth/me`: Retrieve current logged-in user profile.

### Admin Management (`role: admin`)
- `GET /api/admin/stats`: KPI metrics, revenue summary, and department distribution.
- `GET /api/admin/doctors`: Full roster of doctors with departments and status.
- `POST /api/admin/doctors`: Add a new consultant doctor.
- `PUT /api/admin/doctors/:id`: Update doctor details and consulting timings.
- `DELETE /api/admin/doctors/:id`: Remove doctor from registry.
- `GET /api/admin/patients`: All registered patient medical profiles.
- `DELETE /api/admin/patients/:id`: Delete patient record.
- `GET /api/admin/appointments`: Global appointments overview with multi-parameter filtering.

### Doctor Workstation (`role: doctor`)
- `GET /api/doctor/profile`: Attending doctor chamber and department details.
- `GET /api/doctor/appointments`: Assigned appointment queue (filterable by date and status).
- `PATCH /api/doctor/appointments/:id/status`: Update status (Confirmed / Completed / Cancelled).
- `POST /api/doctor/appointments/:id/consultation`: Record clinical notes, diagnosis, and prescription medications.
- `GET /api/doctor/patients`: Patients treated by the doctor.
- `GET /api/doctor/patients/:patientId/history`: Complete medical visit history of a patient.

### Patient Services (`role: patient`)
- `GET /api/patient/profile`: Patient health card details.
- `PUT /api/patient/profile`: Update address, blood group, allergies, emergency contact.
- `GET /api/patient/appointments`: List of all appointments booked by this patient.
- `POST /api/appointments`: Book an appointment (with conflict check).
- `GET /api/appointments/slots`: Live slot availability for a doctor on a specific date.
- `POST /api/appointments/:id/cancel`: Cancel an appointment with a documented reason.

---

## 🎓 Final Year Project Viva / Defense Questions

### Q1: Why use SQLite via WebAssembly (`sql.js`) instead of external MySQL/MongoDB?
> **Answer**: `sql.js` compiles official SQLite to WebAssembly, providing an ACID-compliant relational SQL engine that runs entirely within the Node.js process and persists to disk. This ensures zero external database installations, zero port conflicts, and guarantees the project runs immediately on any evaluation PC with zero configuration.

### Q2: How does the system handle appointment scheduling conflicts?
> **Answer**: When a patient attempts to book a slot, the system queries the `appointments` table for existing non-cancelled records matching the same `doctor_id`, `appointment_date`, and `time_slot`. If a clash exists, it rejects the request with an HTTP 409 Conflict status. The frontend also fetches live slot statuses in real-time, greying out booked slots.

### Q3: How is Role-Based Access Control (RBAC) implemented?
> **Answer**: RBAC is enforced on both ends:
> 1. **Backend**: Custom Express middleware `authenticate` decrypts and verifies the JWT token, and `authorize(...roles)` blocks unauthorized access with HTTP 403 Forbidden.
> 2. **Frontend**: The `ProtectedRoute` component intercepts navigation and redirects users to their designated role dashboard if they try to access unauthorized routes.

### Q4: How are prescriptions and medical notes stored?
> **Answer**: Prescriptions are stored as structured JSON arrays containing medication name, dosage, timing (Before/After food), and duration. The system formats this data into an official printable clinical slip with the hospital's letterhead and doctor's signature box.

---

**Developed for Academic Evaluation • D. Y. Patil Medical College, Hospital & Research Centre, Kolhapur**
#   H o s p i t a l - M a n a g e m e n t  
 