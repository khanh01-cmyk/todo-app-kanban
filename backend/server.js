require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const { seedIfEmpty } = require('./seed/seedTasks');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.length === 0 ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Không được phép truy cập bởi chính sách CORS.'));
    },
    credentials: true,
  })
);

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/tasks', taskRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Không tìm thấy đường dẫn API yêu cầu.' });
});

app.use((err, req, res, next) => {
  console.error(err.stack || err.message);
  res.status(500).json({ message: err.message || 'Đã xảy ra lỗi máy chủ.' });
});

connectDB()
  .then(async () => {
    if (process.env.AUTO_SEED === 'true') {
      await seedIfEmpty();
    }
    app.listen(PORT, () => {
      console.log(`Máy chủ đang chạy tại cổng ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Không thể khởi động máy chủ do lỗi kết nối MongoDB:', error.message);
    process.exit(1);
  });
