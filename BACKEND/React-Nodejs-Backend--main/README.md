# Health Connect Hub - Backend

## Run locally

```bash
cd BACKEND/React-Nodejs-Backend--main
npm install
cp .env.example .env
npm start
```

Set `MONGODB_URI` and a long random `JWT_SECRET` in `.env`. The API listens on `PORT` (default `3000`).

## Demo data and login

Run `npm run seed` once against the target database to populate specialties, doctors, patients, availability, and sample appointments. The seed can be rerun safely.

- Patient: `demo.patient@healthconnect.test` / `DemoPatient2026!`
- Doctor: `demo.doctor@healthconnect.test` / `DemoPatient2026!`

These are public demo credentials and use fictional sample records only. Do not store real patient data in a portfolio demo database.

## Requirements

- Node.js 20.19+
- MongoDB (Atlas or local)
- Environment variables: see `.env.example` (`MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, and `PORT`; SMTP variables are optional)

## Available API

### Auth
- `POST /api/auth/register` - Register (name, email, password, role?, phone?)
- `POST /api/auth/login` - Login (email, password)

### Doctors
- `GET /api/doctors` - List doctors (query: specialty, search)
- `GET /api/doctors/specialties` - List specialties
- `GET /api/doctors/:id` - Doctor profile + availability

### Appointments
- `POST /api/appointments/book` - Book appointment (auth) { doctorId, date, time, notes? }
- `GET /api/appointments/my-appointments` - My appointments (auth)
- `PUT /api/appointments/:id/cancel` - Cancel (auth)
- `PUT /api/appointments/:id/reschedule` - Reschedule (auth) { date, time }
- `PUT /api/appointments/:id/status` - Update status (auth) { status: 'confirmed'|'completed' }

### Patients
- `GET /api/patients/profile` - My profile (auth)
- `PUT /api/patients/profile` - Update profile (auth)

## Default port: 3000
