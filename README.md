# Hospital Management System

A full-stack hospital management web app built for **D. Y. Patil Medical College, Hospital & Research Centre, Kolhapur** as an academic project.

It lets admins, doctors, and patients manage OPD appointments, patient details, and prescriptions in one place.

## Features

**Admin**
- View basic stats like total doctors, patients, appointments, and consultation revenue
- Add, edit, activate/deactivate, or delete doctors
- View and remove patient records
- View and filter all appointments

**Doctor**
- See today's and upcoming appointments
- Update appointment status (pending, confirmed, completed, cancelled)
- Add notes, diagnosis, and prescription for a visit
- Check patient visit history

**Patient**
- Register and update personal/medical profile (blood group, allergies, emergency contact, address)
- Browse departments and doctors
- Book appointments by picking an available 30-minute time slot (prevents double booking)
- Cancel appointments with a reason
- View and print prescriptions

## Tech Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express
- **Database:** SQLite using `sql.js` (saved locally in `server/data/dypatil_hospital.db`, no separate DB setup needed)
- **Auth:** JWT (`jsonwebtoken`) and `bcryptjs`

## Folder Structure

```
Hospital-Management/
├── client/        # React frontend (runs on port 5173)
├── server/        # Express backend and SQLite database (runs on port 5000)
├── run-dev.js     # Runs both frontend and backend together
├── test_e2e.js    # Simple API test script
└── package.json
```

## How to Run Locally

Make sure you have **Node.js (v18+)** installed.

1. Clone the repository:
   ```bash
   git clone https://github.com/Samarth2803/Hospital-Management.git
   cd Hospital-Management
   ```

2. Install dependencies for both frontend and backend:
   ```bash
   npm run install-all
   ```

3. Seed the database with sample departments, doctors, patients, and appointments:
   ```bash
   npm run seed
   ```

4. Start both servers:
   ```bash
   npm run dev
   ```

5. Open the app in your browser:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - Health check: `http://localhost:5000/api/health`

## Other Commands

- `npm run server` – start only the backend (with nodemon)
- `npm run client` – start only the frontend
- `node test_e2e.js` – run basic end-to-end API checks while the backend is running (run `npm run seed` again after if you want clean sample data)

## Demo Login

The login page (`/login`) has quick 1-click demo buttons for Admin, Doctor, and Patient accounts. Running `npm run seed` also prints the demo login details in the terminal.

## Environment Variables (Optional)

You don't need a `.env` file to run this project locally. If you want to change defaults, create `server/.env`:

```env
PORT=5000
JWT_SECRET=your_secret_key
```

## Main API Routes

- `/api/auth` – login, register patient, get current user
- `/api/departments` – list departments and doctors in each department
- `/api/appointments` – check slots, book, view details, cancel
- `/api/admin` – dashboard stats, manage doctors/patients, view all appointments
- `/api/doctor` – doctor profile, appointments, save consultation/prescription, patient history
- `/api/patient` – patient profile and own appointments

## Author

Samarth Powar – [@Samarth2803](https://github.com/Samarth2803)
