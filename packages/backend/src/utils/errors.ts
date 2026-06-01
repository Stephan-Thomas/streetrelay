/**
 * Custom Error Classes and Error Handling Utilities
 */

import { Request, Response, NextFunction } from 'express';
import { ApiResponse, ApiError as ApiErrorType } from '@streetrelay/shared';

// ============================================
// Custom Error Classes
// ============================================

export class ApiError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;
  public readonly isOperational: boolean;

  constructor(
    code: string,
    message: string,
    statusCode: number = 500,
    details?: Record<string, unknown>,
    isOperational: boolean = true
  ) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where error was thrown
    Error.captureStackTrace(this, this.constructor);
  }

  public toJSON(): ApiErrorType {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      stack: process.env.NODE_ENV === 'development' ? this.stack : undefined,
    };
  }
}

// ============================================
// Specific Error Types
// ============================================

export class ValidationError extends ApiError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('VALIDATION_ERROR', message, 400, details);
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication failed', details?: Record<string, unknown>) {
    super('AUTH_ERROR', message, 401, details);
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string = 'Not authorized') {
    super('FORBIDDEN', message, 403);
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string = 'Resource') {
    super('NOT_FOUND', `${resource} not found`, 404);
  }
}

export class ConflictError extends ApiError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('CONFLICT', message, 409, details);
  }
}

export class RateLimitError extends ApiError {
  constructor(message: string = 'Rate limit exceeded') {
    super('RATE_LIMIT_EXCEEDED', message, 429);
  }
}

export class StellarNetworkError extends ApiError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('STELLAR_NETWORK_ERROR', message, 502, details);
  }
}

export class VoucherError extends ApiError {
  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(code, message, 400, details);
  }
}

// ============================================
// Error Handler Middleware
// ============================================

export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response<ApiResponse>,
  _next: NextFunction
): void => {
  const apiError = err instanceof ApiError ? err : new ApiError(
    'INTERNAL_ERROR',
    err.message || 'An unexpected error occurred',
    500,
    undefined,
    false
  );

  // Log error
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, {
    error: apiError.toJSON(),
    userId: (req as any).user?.id,
    userAgent: req.get('user-agent'),
  });

  // Send error response
  res.status(apiError.statusCode).json({
    success: false,
    error: apiError.toJSON(),
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] as string || 'N/A',
  });
};

// ============================================
// Async Handler Wrapper
// ============================================

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// ============================================
// Error Code Messages
// ============================================

export const ERROR_MESSAGES: Record<string, string> = {
  AUTH_INVALID_CREDENTIALS: 'Invalid email or password',
  AUTH_TOKEN_EXPIRED: 'Authentication token has expired',
  AUTH_TOKEN_INVALID: 'Invalid authentication token',
  AUTH_USER_NOT_FOUND: 'User not found',
  AUTH_EMAIL_EXISTS: 'Email already registered',
  VOUCHER_NOT_FOUND: 'Voucher not found',
  VOUCHER_EXPIRED: 'Voucher has expired',
  VOUCHER_ALREADY_REDEEMED: 'Voucher has already been redeemed',
  VOUCHER_INVALID_SIGNATURE: 'Invalid voucher signature',
  VOUCHER_INVALID_AMOUNT: 'Invalid voucher amount',
  VOUCHER_DOUBLE_SPEND: 'Voucher double-spend detected',
  TRANSACTION_NOT_FOUND: 'Transaction not found',
  TRANSACTION_FAILED: 'Transaction failed',
  TRANSACTION_INSUFFICIENT_BALANCE: 'Insufficient balance',
  STELLAR_NETWORK_ERROR: 'Stellar network error',
  STELLAR_TRANSACTION_FAILED: 'Stellar transaction failed',
  VALIDATION_ERROR: 'Validation error',
  INVALID_INPUT: 'Invalid input',
  INTERNAL_ERROR: 'Internal server error',
  SERVICE_UNAVAILABLE: 'Service unavailable',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
};

// ============================================
// Handle Prisma Errors
// ============================================

export const handlePrismaError = (error: any): ApiError => {
  // Prisma known error codes
  switch (error.code) {
    case 'P2000':
      return new ValidationError('Value out of range', { field: error.meta?.field_name });
    case 'P2002':
      return new ConflictError('Unique constraint failed', { fields: error.meta?.target });
    case 'P2003':
      return new ValidationError('Foreign key constraint failed', { field: error.meta?.field_name });
    case 'P2025':
      return new NotFoundError('Record not found');
    case 'P2021':
      return new NotFoundError('Table does not exist');
    default:
      return new ApiError('DATABASE_ERROR', 'Database operation failed', 500);
  }
};