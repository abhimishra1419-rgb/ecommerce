const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// ✅ CORS — allow all origins (change in production)
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Serve uploads folder — create if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Created uploads directory');
}
app.use('/uploads', express.static(uploadsDir));

// ✅ Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!', time: new Date().toISOString() });
});

// ✅ Routes — each wrapped in try/catch to catch missing file errors
const loadRoute = (routePath, label) => {
  try {
    return require(routePath);
  } catch (err) {
    console.error(`❌ Failed to load route [${label}]:`, err.message);
    return express.Router().all('*', (req, res) =>
      res.status(500).json({ message: `Route ${label} failed to load: ${err.message}` })
    );
  }
};

app.use('/api/auth',     loadRoute('./routes/auth',     'auth'));
app.use('/api/products', loadRoute('./routes/products', 'products'));
app.use('/api/orders',   loadRoute('./routes/orders',   'orders'));
app.use('/api/users',    loadRoute('./routes/users',    'users'));
app.use('/api/payment',  loadRoute('./routes/payment',  'payment'));
app.use('/api/settings', loadRoute('./routes/settings', 'settings'));

// ✅ Global error handler (catches errors thrown inside routes)
app.use((err, req, res, next) => {
  console.error('🔥 Server Error:', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error'
  });
});

// ✅ 404 handler — must come after all routes
app.use((req, res) => {
  console.log(`⚠️  404 - ${req.method} ${req.url}`);
  res.status(404).json({ message: `Route not found: ${req.method} ${req.url}` });
});

// ✅ MongoDB connection — start server only after DB connects
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shopease', {
      serverSelectionTimeoutMS: 5000, // Fail fast if MongoDB not running
    });
    console.log('✅ MongoDB Connected');

    // ✅ Create default admin if not exists
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');

    const existing = await User.findOne({ email: 'admin@shopease.com' });
    if (!existing) {
      const hash = await bcrypt.hash('Admin@123', 10);
      await User.create({
        name: 'Admin',
        email: 'admin@shopease.com',
        password: hash,
        role: 'admin'
      });
      console.log('✅ Admin created: admin@shopease.com / Admin@123');
    } else {
      console.log('ℹ️  Admin already exists');
    }

    // ✅ Start listening only after DB is ready
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 Test it: http://localhost:${PORT}/api/test`);
    });

  } catch (err) {
    console.error('❌ MongoDB Connection Failed:', err.message);
    console.error('👉 Make sure MongoDB is running: mongod');
    process.exit(1); // Exit so nodemon restarts cleanly
  }
};

// ✅ Handle uncaught errors — prevent silent crashes
process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 Unhandled Promise Rejection:', reason);
  process.exit(1);
});

startServer();