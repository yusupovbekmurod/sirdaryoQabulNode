const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/database');

// Environment variables
dotenv.config();

// Database connection
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/murojaatlar', require('./routes/murojaatRoutes'));
app.use('/api/sohalar', require('./routes/sohaRoutes'));
app.use('/api/statistika', require('./routes/statistikaRoutes'));

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API ishlamoqda',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me'
      },
      users: {
        getAll: 'GET /api/users',
        getOne: 'GET /api/users/:id',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      },
      murojaatlar: {
        getAll: 'GET /api/murojaatlar',
        getOne: 'GET /api/murojaatlar/:id',
        create: 'POST /api/murojaatlar',
        update: 'PUT /api/murojaatlar/:id',
        delete: 'DELETE /api/murojaatlar/:id'
      },
      sohalar: {
        getAll: 'GET /api/sohalar',
        getOne: 'GET /api/sohalar/:id',
        create: 'POST /api/sohalar',
        update: 'PUT /api/sohalar/:id',
        delete: 'DELETE /api/sohalar/:id'
      },
      statistika: {
        getMurojaatStatistika: 'GET /api/statistika/murojaatlar',
        exportAll: 'GET /api/statistika/export/all',
        exportByStatus: 'GET /api/statistika/export/:status (pending/rejected/accepted/answered)'
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route topilmadi'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server xatosi',
    error: err.message
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server ${PORT} portda ishlamoqda`);
  console.log(`📍 http://localhost:${PORT}`);
});
