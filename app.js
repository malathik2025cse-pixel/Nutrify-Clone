const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');

// Getting Route Config
const userRoutes = require('./routes/userRoutes');
const foodRoutes = require('./routes/foodRoutes');
const trackRoutes = require('./routes/trackRoutes');

// Creating Server
const app = express();

// Required behind Render's reverse proxy so express-rate-limit reads client IP accurately
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Applying middleware and security to all routes
app.use(express.json());
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'https:', 'http:'],
        'font-src': ["'self'", 'https:', 'data:'],
        'style-src': ["'self'", 'https:', "'unsafe-inline'"],
        'connect-src': ["'self'", 'https:', 'http:'],
      },
    },
  })
);
app.use(cors(corsOptions));

function getHealthPayload() {
  const isConnected = mongoose.connection.readyState === 1;
  return {
    statusCode: isConnected ? 200 : 503,
    body: {
      status: isConnected ? 'ok' : 'degraded',
      service: 'Nutrify API',
      database: isConnected ? 'connected' : 'disconnected',
    },
  };
}

// Health Check Routes (before SPA fallback)
app.get('/health', (req, res) => {
  const { statusCode, body } = getHealthPayload();
  res.status(statusCode).json(body);
});

app.get('/api/health', (req, res) => {
  const { statusCode, body } = getHealthPayload();
  res.status(statusCode).json(body);
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/tracks', trackRoutes);

// Return JSON 404 for unknown API endpoints before frontend SPA fallback
app.use('/api', (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Serve production Vite frontend build in single-service deployment
const frontendDistPath = path.join(__dirname, 'frontend', 'dist');
const frontendIndexPath = path.join(frontendDistPath, 'index.html');

if (fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));

  // Express 5 compatible SPA fallback for client-side React Router routes
  app.get('/{*splat}', (req, res) => {
    res.sendFile(frontendIndexPath);
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'Nutrify API',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      frontendBuild: 'not found (run npm run build)',
    });
  });
}

// 404 Handler for non-GET routes when no route matched
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'CORS origin not allowed' });
  }
  console.error(err);
  return res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

module.exports = app;
