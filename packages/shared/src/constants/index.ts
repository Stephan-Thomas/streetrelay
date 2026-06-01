/**
 * Application constants
 */

// ============================================
// API Constants
// ============================================

export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// ============================================
// Voucher Constants
// ============================================

export const VOUCHER_CODE_LENGTH = 12;
export const VOUCHER_CODE_CHARSET = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const VOUCHER_NONCE_LENGTH = 32;

export const DEFAULT_VOUCHER_EXPIRY_HOURS = 24;
export const MAX_VOUCHER_EXPIRY_HOURS = 168; // 7 days
export const MIN_VOUCHER_EXPIRY_MINUTES = 5;

export const DEFAULT_CURRENCY = 'XLM';
export const SUPPORTED_CURRENCIES = ['XLM', 'USD', 'EUR', 'NGN', 'KES', 'GHS'];

export const SIGNATURE_VERSION = 'v1';

// ============================================
// Stellar Constants
// ============================================

export const STELLAR_BASE_FEE = 100; // 100 stroops
export const STELLAR_ASSET_TYPE_NATIVE = 'native';

export const STELLAR_NETWORKS = {
  mainnet: {
    passphrase: 'Public Global Stellar Network ; September 2015',
    horizonUrl: 'https://horizon.stellar.org',
  },
  testnet: {
    passphrase: 'Test SDF Network ; September 2015',
    horizonUrl: 'https://horizon-testnet.stellar.org',
    friendbotUrl: 'https://friendbot.stellar.org?addr=',
  },
  futurenet: {
    passphrase: 'Test SDF Future Network ; October 2022',
    horizonUrl: 'https://horizon-futurenet.stellar.org',
  },
} as const;

// ============================================
// Authentication Constants
// ============================================

export const JWT_ACCESS_TOKEN_EXPIRES_IN = '15m';
export const JWT_REFRESH_TOKEN_EXPIRES_IN = '7d';
export const BCRYPT_ROUNDS = 12;

// ============================================
// Rate Limiting Constants
// ============================================

export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_MAX_REQUESTS = 100;
export const RATE_LIMIT_MAX_AUTH_REQUESTS = 5;

// ============================================
// Redis Constants
// ============================================

export const REDIS_KEY_PREFIX = 'streetrelay:';
export const REDIS_DEFAULT_TTL = 3600; // 1 hour

export const REDIS_KEYS = {
  SESSION: `${REDIS_KEY_PREFIX}session:`,
  RATE_LIMIT: `${REDIS_KEY_PREFIX}rate:`,
  VOUCHER: `${REDIS_KEY_PREFIX}voucher:`,
  CACHE: `${REDIS_KEY_PREFIX}cache:`,
  LOCK: `${REDIS_KEY_PREFIX}lock:`,
  QUEUE: `${REDIS_KEY_PREFIX}queue:`,
} as const;

// ============================================
// Queue Constants
// ============================================

export const QUEUE_CONCURRENCY = 5;
export const QUEUE_MAX_RETRIES = 3;
export const QUEUE_RETRY_DELAY_MS = 5000;
export const QUEUE_BACKOFF_MULTIPLIER = 2;

// ============================================
// Validation Constants
// ============================================

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\+?[\d\s-()]{10,}$/;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

// ============================================
// File Upload Constants
// ============================================

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

// ============================================
// QR Code Constants
// ============================================

export const QR_CODE_VERSION = '1';
export const QR_CODE_ERROR_CORRECTION = 'M';
export const QR_CODE_SIZE = 256;

// ============================================
// Error Codes
// ============================================

export const ERROR_CODES = {
  // Authentication errors
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_USER_NOT_FOUND: 'AUTH_USER_NOT_FOUND',
  AUTH_EMAIL_EXISTS: 'AUTH_EMAIL_EXISTS',

  // Voucher errors
  VOUCHER_NOT_FOUND: 'VOUCHER_NOT_FOUND',
  VOUCHER_EXPIRED: 'VOUCHER_EXPIRED',
  VOUCHER_ALREADY_REDEEMED: 'VOUCHER_ALREADY_REDEEMED',
  VOUCHER_INVALID_SIGNATURE: 'VOUCHER_INVALID_SIGNATURE',
  VOUCHER_INVALID_AMOUNT: 'VOUCHER_INVALID_AMOUNT',
  VOUCHER_DOUBLE_SPEND: 'VOUCHER_DOUBLE_SPEND',

  // Transaction errors
  TRANSACTION_NOT_FOUND: 'TRANSACTION_NOT_FOUND',
  TRANSACTION_FAILED: 'TRANSACTION_FAILED',
  TRANSACTION_INSUFFICIENT_BALANCE: 'TRANSACTION_INSUFFICIENT_BALANCE',

  // Stellar errors
  STELLAR_NETWORK_ERROR: 'STELLAR_NETWORK_ERROR',
  STELLAR_TRANSACTION_FAILED: 'STELLAR_TRANSACTION_FAILED',

  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // System errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
} as const;

// ============================================
// Success Messages
// ============================================

export const SUCCESS_MESSAGES = {
  VOUCHER_CREATED: 'Voucher created successfully',
  VOUCHER_REDEEMED: 'Voucher redeemed successfully',
  VOUCHER_VERIFIED: 'Voucher verified successfully',
  USER_REGISTERED: 'User registered successfully',
  USER_LOGGED_IN: 'User logged in successfully',
  TRANSACTION_COMPLETED: 'Transaction completed successfully',
} as const;

// ============================================
// Device Platforms
// ============================================

export const PLATFORMS = {
  WEB: 'web',
  IOS: 'ios',
  ANDROID: 'android',
  DESKTOP: 'desktop',
} as const;

// ============================================
// Cache TTL Constants (in seconds)
// ============================================

export const CACHE_TTL = {
  USER_PROFILE: 300, // 5 minutes
  WALLET_BALANCE: 60, // 1 minute
  VOUCHER_STATUS: 30, // 30 seconds
  ANALYTICS: 900, // 15 minutes
  EXCHANGE_RATES: 3600, // 1 hour
} as const;

// ============================================
// Feature Flags
// ============================================

export const FEATURE_FLAGS = {
  ENABLE_OFFLINE_MODE: true,
  ENABLE_QR_SCANNING: true,
  ENABLE_WEBSOCKETS: true,
  ENABLE_ANALYTICS: true,
  ENABLE_FRAUD_DETECTION: false, // TODO: Implement fraud detection
  ENABLE_RATE_LIMITING: true,
  ENABLE_CASSANDRA_CLUSTERING: false, // TODO: For future scaling
} as const;