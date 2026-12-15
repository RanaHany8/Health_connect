import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connection from './Databases/dbConnection.js';
import authRoutes from './Modules/Auth/auth.route.js';
import appointmentRoutes from './Modules/Appointment/appointment.route.js';
import doctorRoutes from './Modules/Doctor/doctor.route.js';
import patientRoutes from './Modules/Patient/patient.route.js';
import adminRoutes from './Modules/Admin/admin.routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in the environment');
}

const configuredOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

const corsOptions = {
    origin(origin, callback) {
        if (!origin) return callback(null, true);

        const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
        const isVercel = /^https:\/\/(?:[a-z0-9-]+\.)*vercel\.app$/i.test(origin);
        const isConfigured = configuredOrigins.includes(origin.replace(/\/$/, ''));

        callback(null, isLocalhost || isVercel || isConfigured);
    },
};

app.use(cors(corsOptions));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Health Connect Hub API - Server is running!');
});

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use("/admin", adminRoutes);

connection().then(() => {
    app.listen(PORT, () => {
        console.log(`Health Connect Hub API is listening on port ${PORT}`);
    });
}).catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
