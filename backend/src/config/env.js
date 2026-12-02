const path = require('path');
const dotenv = require('dotenv');

const ROOT_DIR = path.resolve(__dirname, '..', '..');

// Local development reads backend/.env. In Docker the variables come from docker-compose
// instead (dotenv never overrides variables that are already set).
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

// Fail fast when required secrets are missing instead of starting an insecure server.
const REQUIRED_VARS = ['MONGODB_URI', 'JWT_SECRET'];
const missing = REQUIRED_VARS.filter((key) => !process.env[key] || !process.env[key].trim());
if (missing.length > 0) {
  throw new Error(
    `Missing required environment variable(s): ${missing.join(', ')}. ` +
      'Copy .env.example to .env and provide the values.'
  );
}

if (process.env.JWT_SECRET.trim().length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long. Use a long random value.');
}

const toPositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

// jsonwebtoken treats a numeric *string* as milliseconds, so convert plain numbers to seconds.
const parseExpiresIn = (value) => {
  if (!value || !value.trim()) return '1h';
  const trimmed = value.trim();
  return /^\d+$/.test(trimmed) ? Number(trimmed) : trimmed;
};

const parseTrustProxy = (value) => {
  if (value === undefined || value.trim() === '' || value.trim().toLowerCase() === 'false') return false;
  if (value.trim().toLowerCase() === 'true') return true;
  const asNumber = Number(value);
  return Number.isInteger(asNumber) ? asNumber : value.trim();
};

const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';

/**
 * CORS_ORIGIN is a comma separated list of exact frontend origins, e.g.
 *   http://localhost:5173,http://localhost:8080
 * A wildcard is refused so the API never accepts requests from any website.
 */
const parseCorsOrigin = (value) => {
  if (!value || !value.trim()) return [DEFAULT_CORS_ORIGIN];

  const origins = value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (origins.includes('*')) {
    throw new Error('CORS_ORIGIN must list the frontend origin(s) explicitly. The wildcard "*" is not allowed.');
  }
  return origins;
};

const nodeEnv = process.env.NODE_ENV || 'development';

module.exports = Object.freeze({
  rootDir: ROOT_DIR,
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: toPositiveInt(process.env.PORT, 3000),

  mongodbUri: process.env.MONGODB_URI.trim(),
  // The assignment requires this exact database name.
  dbName: 'comp3123_assignment2',

  jwtSecret: process.env.JWT_SECRET.trim(),
  jwtExpiresIn: parseExpiresIn(process.env.JWT_EXPIRES_IN),
  bcryptSaltRounds: Math.min(Math.max(toPositiveInt(process.env.BCRYPT_SALT_ROUNDS, 12), 10), 15),

  rateLimit: {
    windowMs: toPositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    max: toPositiveInt(process.env.RATE_LIMIT_MAX, 300),
    authWindowMs: toPositiveInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    loginMax: toPositiveInt(process.env.LOGIN_RATE_LIMIT_MAX, 5),
    signupMax: toPositiveInt(process.env.SIGNUP_RATE_LIMIT_MAX, 20),
  },

  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  corsOrigin: parseCorsOrigin(process.env.CORS_ORIGIN),

  upload: {
    // Folder where profile pictures are stored (served at /uploads).
    dir: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || 'uploads'),
    // Maximum profile picture size in megabytes.
    maxFileSizeBytes: Math.round(
      Math.min(Math.max(Number(process.env.UPLOAD_MAX_SIZE_MB) || 2, 0.1), 10) * 1024 * 1024
    ),
  },

  logLevel: process.env.LOG_LEVEL || 'info',
  logDir: path.resolve(ROOT_DIR, process.env.LOG_DIR || 'logs'),
});
