/**
 * Express Application Setup
 */

import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { API_PREFIX, ERROR_CODES } from '@streetrelay/shared';

// Import routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import voucherRoutes from './routes/voucher.routes';
import walletRoutes from './routes/wallet.routes';
import transactionRoutes from './routes/transaction.routes';
import analyticsRoutes from './routes/analytics.routes';
import adminRoutes from './routes/admin.routes';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { ApiError } from './utils/errors';

const app: Express = express();

// ============================================
// Security Middleware
// ============================================

// Set security headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: process.env.CORS_CREDENTIALS === 'true',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: {
    success: false,
    error: {
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message: 'Too many requests, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: {
    success: false,
    error: {
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message: 'Too many authentication attempts, please try again later.',
    },
  },
});

// ============================================
// Body Parsing
// ============================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ============================================
// Compression
// ============================================

app.use(compression());

// ============================================
// Request Logging
// ============================================

app.use(requestLogger);

// ============================================
// Health Check
// ============================================

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.APP_VERSION || '0.1.0',
    },
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] as string || 'N/A',
  });
});

// ============================================
// API Routes
// ============================================

// Authentication routes
app.use(`${API_PREFIX}/auth`, authLimiter, authRoutes);

// User routes
app.use(`${API_PREFIX}/users`, userRoutes);

// Voucher routes
app.use(`${API_PREFIX}/vouchers`, voucherRoutes);

// Wallet routes
app.use(`${API_PREFIX}/wallets`, walletRoutes);

// Transaction routes
app.use(`${API_PREFIX}/transactions`, transactionRoutes);

// Analytics routes
app.use(`${API_PREFIX}/analytics`, analyticsRoutes);

// Admin routes (protected)
app.use(`${API_PREFIX}/admin`, adminRoutes);

// ============================================
// 404 Handler
// ============================================

app.use('*', (req: Request, res: Response, next: NextFunction) => {
  next(new ApiError(
    ERROR_CODES.NOT_FOUND,
    `Route ${req.originalUrl} not found`,
    404
  ));
});

// ============================================
// Error Handling
// ============================================

app.use(errorHandler);

export default app;