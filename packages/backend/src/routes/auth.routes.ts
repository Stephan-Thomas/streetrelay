/**
 * Authentication Routes
 */

import { Router } from 'express';
import { asyncHandler } from '../utils/errors';
import { validate } from '../middleware/validate';
import { authController } from '../controllers/auth.controller';
import { registerSchema, loginSchema, refreshTokenSchema } from '../validators/auth.validators';

const router = Router();

// POST /api/v1/auth/register
router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(authController.register)
);

// POST /api/v1/auth/login
router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(authController.login)
);

// POST /api/v1/auth/refresh
router.post(
  '/refresh',
  validate(refreshTokenSchema),
  asyncHandler(authController.refreshToken)
);

// POST /api/v1/auth/logout
router.post(
  '/logout',
  asyncHandler(authController.logout)
);

// POST /api/v1/auth/forgot-password
router.post(
  '/forgot-password',
  asyncHandler(authController.forgotPassword)
);

// POST /api/v1/auth/reset-password
router.post(
  '/reset-password',
  asyncHandler(authController.resetPassword)
);

// POST /api/v1/auth/verify-email
router.post(
  '/verify-email',
  asyncHandler(authController.verifyEmail)
);

// GET /api/v1/auth/me
router.get(
  '/me',
  asyncHandler(authController.getCurrentUser)
);

export default router;