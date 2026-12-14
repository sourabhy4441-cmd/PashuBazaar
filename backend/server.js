require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const animalRoutes = require('./routes/animalRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Response Compression (Gzip / Deflate)
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  },
  threshold: 1024 // Only compress payloads larger than 1KB
}));

// Security Headers Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginEmbedderPolicy: false,
  dnsPrefetchControl: { allow: true },
  frameguard: { action: 'deny' },
  hsts: process.env.NODE_ENV === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Permissive in dev, credentials allowed
    }
  },
  credentials: true,
}));

// Rate limiter for general APIs (Relaxed in testing to prevent false positives)
const isTestEnv = process.env.NODE_ENV === 'test';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 10000 : 500,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 10000 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: { success: false, message: 'Too many authentication attempts, please try again later.' }
});

app.use('/api', apiLimiter);
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);

// Parsers
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static file serving for uploads with caching and safe directory check
const uploadDir = path.join(__dirname, 'uploads');
const fs = require('fs');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir, {
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : '1h',
  etag: true
}));

// SEO - robots.txt
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.set('Cache-Control', 'public, max-age=86400');
  res.send(
`User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin
Disallow: /buyer/
Disallow: /seller/
Disallow: /dashboard
Disallow: /profile

Sitemap: https://pashubazaar.in/sitemap.xml
`
  );
});

// SEO - Dynamic sitemap.xml
app.get('/sitemap.xml', async (req, res) => {
  try {
    const Animal = require('./models/Animal');
    const animals = await Animal.find({ status: 'active' }).select('_id updatedAt category').limit(500).lean();
    const baseUrl = process.env.CLIENT_URL || 'https://pashubazaar.in';
    
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    
    const staticPages = [
      { path: '', priority: '1.0', changefreq: 'daily' },
      { path: 'buy-animals', priority: '0.9', changefreq: 'hourly' },
      { path: 'categories', priority: '0.8', changefreq: 'daily' },
      { path: 'sell-animal', priority: '0.8', changefreq: 'weekly' },
      { path: 'about', priority: '0.5', changefreq: 'monthly' },
      { path: 'contact', priority: '0.5', changefreq: 'monthly' },
    ];
    
    staticPages.forEach(p => {
      xml += `  <url>\n    <loc>${baseUrl}/${p.path}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
    });
    
    animals.forEach(a => {
      const lastMod = a.updatedAt ? new Date(a.updatedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      xml += `  <url>\n    <loc>${baseUrl}/animal/${a._id}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
    });
    
    xml += `</urlset>`;
    res.type('application/xml');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (err) {
    res.status(500).send('Error generating sitemap');
  }
});

// Production Health Status Helper
const getHealthStatus = () => {
  const mongoose = require('mongoose');
  const stateMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  const dbState = mongoose.connection ? stateMap[mongoose.connection.readyState] || 'unknown' : 'disconnected';
  return {
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbState,
      name: mongoose.connection?.name || 'pashubazaar'
    },
    system: {
      nodeVersion: process.version,
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      heapUsedMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
    },
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  };
};

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    app: 'PashuBazaar API',
    version: '1.0.0',
    status: 'running',
    message: 'Welcome to PashuBazaar Animal Marketplace API',
    endpoints: {
      v1: '/api/v1',
      legacy: '/api',
      health: '/api/v1/health',
      sitemap: '/sitemap.xml',
      robots: '/robots.txt'
    }
  });
});

// Health check endpoints
app.get(['/api/health', '/api/v1/health'], (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json(getHealthStatus());
});

// Register versioned routes under /api/v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/animals', animalRoutes);
app.use('/api/v1/favorites', favoriteRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/notifications', notificationRoutes);

// Backward-compatible routes under /api
app.use('/api/auth', authRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);

// Centralized error handler
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.error('[API Error]:', err.message);
  }
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

const { autoSeedIfEmpty } = require('./utils/autoSeed');

let serverInstance = null;

const startServer = async () => {
  try {
    await connectDB();
    await autoSeedIfEmpty();
    serverInstance = app.listen(PORT, () => {
      console.log(`[PashuBazaar] Server running on http://localhost:${PORT}`);
    });
    return serverInstance;
  } catch (error) {
    console.error('Failed to start server:', error.message);
  }
};

// Graceful shutdown handling
const gracefulShutdown = () => {
  console.log('[PashuBazaar] Graceful shutdown initiated...');
  if (serverInstance) {
    serverInstance.close(() => {
      console.log('[PashuBazaar] HTTP server closed.');
      const mongoose = require('mongoose');
      mongoose.connection.close(false).then(() => {
        console.log('[PashuBazaar] MongoDB connection closed.');
        process.exit(0);
      });
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
