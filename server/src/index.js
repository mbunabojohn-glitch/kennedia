import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1']);

import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import alertRoutes from './routes/alertRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import savedRoutes from './routes/savedRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import talentRoutes from './routes/talentRoutes.js';
import { rejectObjectQuery } from './middleware/validate.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Render terminates TLS at its proxy; trusting the first hop makes req.ip,
// req.protocol and req.secure correct so rate limiting and secure cookies work.
app.set('trust proxy', 1);

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// 10 attempts / 15 min for the credential endpoints.
const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts, please try again later.' },
});

// 100 requests / 15 min for the rest of the API (credential routes excluded).
const apiLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    req.originalUrl.startsWith('/api/auth/login') ||
    req.originalUrl.startsWith('/api/auth/signup') ||
    req.originalUrl.startsWith('/api/auth/google'),
  message: { message: 'Too many requests, please try again later.' },
});

app.use(helmet());

// Only the configured CLIENT_URL origin may call the API with credentials.
// Requests without an Origin header (same-origin, curl, server-to-server) are
// allowed; anything else gets no CORS headers, so the browser blocks it.
const allowedOrigin = process.env.CLIENT_URL;
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || (allowedOrigin && origin === allowedOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Reject any query parameter that is not a plain string, so MongoDB operators
// smuggled in as objects (e.g. ?keyword[$ne]=x) can never reach a filter.
app.use(rejectObjectQuery);

// 20 screening start/submit calls / 15 min, on top of the general API limit.
const applicationLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

// 5 contact messages / hour per IP, on top of the general API limit.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many messages sent. Please try again later.' },
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);
app.use('/api/auth/google', authLimiter);
app.use('/api', apiLimiter);
app.use('/api/applications/start', applicationLimiter);
app.use('/api/applications/submit', applicationLimiter);
app.use('/api/contact', contactLimiter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/talent', talentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Express 5 forwards rejected promises from async handlers here.
app.use((err, req, res, next) => {
  // Log the full error server-side; the client only ever gets a safe message.
  console.error(err);

  const isProduction = process.env.NODE_ENV === 'production';

  if (err.name === 'ValidationError') {
    return res
      .status(400)
      .json({ message: isProduction ? 'Invalid request' : err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: isProduction ? 'Invalid request' : `Invalid value for ${err.path}`,
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({
      message: 'Duplicate value',
      ...(isProduction ? {} : { keys: err.keyValue }),
    });
  }

  // Never leak internal messages or stack traces in production.
  res.status(500).json({ message: 'Server error' });
});

const start = async () => {
  const { MONGODB_URI } = process.env;
  if (MONGODB_URI) {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected');
  } else {
    console.warn('MONGODB_URI not set - skipping database connection');
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

start();
