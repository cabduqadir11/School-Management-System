// backend/src/server.js

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// DB
const { sequelize } = require('./models');

// --- SOO DHOWEEYNTA ROUTES-KA ---
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const classRoutes = require('./routes/classRoutes');
const statsRoutes = require('./routes/statsRoutes');
const parentRoutes = require('./routes/parentRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const authRoutes = require('./routes/authRoutes');
const classScheduleRoutes = require('./routes/classScheduleRoutes');
const classRoutineRoutes = require('./routes/classRoutineRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const schoolUserRoutes = require('./routes/schoolUserRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const financeRoutes = require('./routes/financeRoutes');
const classSubjectRoutes = require('./routes/classSubjectRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const financialRoutes = require('./routes/financialRoutes');
const examRoutes = require('./routes/examRoutes');
const examRoomRoutes = require('./routes/examRoomRoutes');
const examRoomAdjustmentRoutes = require('./routes/examRoomAdjustmentRoutes');
const gradeRoutes = require('./routes/gradeRoutes');
const messageRoutes = require('./routes/messageRoutes');
const eventRoutes = require('./routes/eventRoutes');
const reportRoutes = require('./routes/reportsRoutes');
const marksRoutes = require('./routes/marksRouter');
const studentDashboardRoutes = require('./routes/studentDashboardRoutes');

const app = express();

// 1. MIDDLEWARE (CORS oo taageeraya localhost, Dev Tunnels, iyo CLIENT_URL / Vercel)
const envOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    ...envOrigins
];

const corsOptions = {
    origin(origin, callback) {
        if (!origin) return callback(null, true);

        const isAllowed =
            allowedOrigins.includes(origin) ||
            origin.endsWith('.devtunnels.ms') ||
            origin.endsWith('.vercel.app');

        if (isAllowed) {
            return callback(null, true);
        }
        return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.options('/{*splat}', cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 2. STATIC FILES
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// TEST & HEALTH CONNECTION
app.get('/api/test-connection', (req, res) => {
    res.status(200).json({ message: 'Backend-kii saxda ahaa waa kan kacsana!' });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// 3. ROUTES-KA SYSTEM-KA
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/schedules', classScheduleRoutes);
app.use('/api/routines', classRoutineRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/class-subjects', classSubjectRoutes);
app.use('/api/users', schoolUserRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/exam-rooms', examRoomRoutes);
app.use('/api/exam-room-adjustments', examRoomAdjustmentRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/student-dashboard', studentDashboardRoutes);

// 404 Handler (routes aan jirin)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Global Catch Handler
app.use((err, req, res, next) => {
    console.error('🔥 GLOBAL BACKEND ERROR:', err.stack || err.message);
    const status = err.message && err.message.startsWith('CORS blocked') ? 403 : 500;
    res.status(status).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

const PORT = process.env.PORT || 5000;

// 4. DATABASE SYNC & KICINTA SERVER-KA
sequelize
    .sync({ alter: false })
    .then(() => {
        console.log('---------------------------------------------------------');
        console.log('🚀 Database-kii iyo dhammaan Tables-kii waa dhaldeen! 💎');
        console.log('---------------------------------------------------------');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`🚀 Server-ku wuxuu ku shaqaynayaa port-ka: ${PORT}`);
            console.log('---------------------------------------------------------');
        });
    })
    .catch((err) => {
        console.log('❌ Database Sync Error: ' + err.message);
    });