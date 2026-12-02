const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const env = require('./config/env');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');
const { apiLimiter } = require('./middleware/rateLimiters');
const { UPLOADS_PUBLIC_PATH } = require('./services/file.service');
const healthRoutes = require('./routes/health.routes');
const userRoutes = require('./routes/user.routes');
const employeeRoutes = require('./routes/employee.routes');

const app = express();

app.set('trust proxy', env.trustProxy);

// Security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, ...) and hides X-Powered-By.
app.use(helmet());

// Only the configured frontend origin(s) may call the API from a browser (no wildcard).
app.use(
  cors({
    origin: env.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    // Lets the frontend read when a rate limit resets.
    exposedHeaders: ['Retry-After', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
    maxAge: 600,
  })
);

app.use(requestLogger);

// Parse JSON bodies; small limit to reduce abuse. Malformed JSON is handled by the error handler.
// multipart/form-data bodies (profile picture uploads) are parsed by multer on the employee routes.
app.use(express.json({ limit: '10kb' }));

// Request bodies must be JSON objects (not arrays or primitives).
app.use((req, res, next) => {
  if (req.body !== undefined && (req.body === null || typeof req.body !== 'object' || Array.isArray(req.body))) {
    return next(ApiError.badRequest('Request body must be a JSON object'));
  }
  return next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    status: true,
    message: 'COMP3123 Assignment 2 API',
    health: '/health',
    endpoints: {
      user: '/api/v1/user',
      employees: '/api/v1/emp/employees',
      search: '/api/v1/emp/employees/search?department=&position=',
      uploads: UPLOADS_PUBLIC_PATH,
    },
  });
});

app.use('/health', healthRoutes);

/*
 * Profile pictures. Helmet sends "Cross-Origin-Resource-Policy: same-origin" by default,
 * which would stop the React app (a different origin) from showing the images in <img> tags.
 * Only this route relaxes it to "cross-origin"; every other response keeps the strict value.
 */
app.use(
  UPLOADS_PUBLIC_PATH,
  (req, res, next) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(env.upload.dir, {
    dotfiles: 'deny',
    index: false,
    redirect: false,
    maxAge: '1d',
  })
);

// General rate limit for all API routes (auth routes also have stricter limits).
app.use('/api', apiLimiter);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
