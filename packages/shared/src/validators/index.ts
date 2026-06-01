/**
 * Validation functions for StreetRelay
 */

import { VoucherCreationRequest, LoginRequest, RegisterRequest } from '../types';
import {
  EMAIL_REGEX,
  PHONE_REGEX,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  VOUCHER_CODE_LENGTH,
  VOUCHER_CODE_CHARSET,
  SUPPORTED_CURRENCIES,
  DEFAULT_CURRENCY,
  MAX_VOUCHER_EXPIRY_HOURS,
  MIN_VOUCHER_EXPIRY_MINUTES,
} from '../constants';

// ============================================
// Validation Error Types
// ============================================

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

function createError(field: string, message: string, code: string): ValidationError {
  return { field, message, code };
}

// ============================================
// Email Validation
// ============================================

export function validateEmail(email: string): ValidationError | null {
  if (!email || typeof email !== 'string') {
    return createError('email', 'Email is required', 'REQUIRED');
  }
  
  const trimmed = email.trim().toLowerCase();
  
  if (trimmed.length > 255) {
    return createError('email', 'Email must be less than 255 characters', 'TOO_LONG');
  }
  
  if (!EMAIL_REGEX.test(trimmed)) {
    return createError('email', 'Invalid email format', 'INVALID_FORMAT');
  }
  
  return null;
}

// ============================================
// Password Validation
// ============================================

export function validatePassword(password: string): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (!password || typeof password !== 'string') {
    errors.push(createError('password', 'Password is required', 'REQUIRED'));
    return errors;
  }
  
  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.push(
      createError('password', `Password must be at least ${PASSWORD_MIN_LENGTH} characters`, 'TOO_SHORT')
    );
  }
  
  if (password.length > PASSWORD_MAX_LENGTH) {
    errors.push(
      createError('password', `Password must be less than ${PASSWORD_MAX_LENGTH} characters`, 'TOO_LONG')
    );
  }
  
  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    errors.push(createError('password', 'Password must contain at least one uppercase letter', 'NO_UPPERCASE'));
  }
  
  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    errors.push(createError('password', 'Password must contain at least one lowercase letter', 'NO_LOWERCASE'));
  }
  
  // Check for at least one number
  if (!/[0-9]/.test(password)) {
    errors.push(createError('password', 'Password must contain at least one number', 'NO_NUMBER'));
  }
  
  // Check for at least one special character
  // TODO: Consider making special character requirement configurable
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push(
      createError('password', 'Password must contain at least one special character', 'NO_SPECIAL_CHAR')
    );
  }
  
  return errors;
}

// ============================================
// Stellar Public Key Validation
// ============================================

export function validateStellarPublicKey(publicKey: string): ValidationError | null {
  if (!publicKey || typeof publicKey !== 'string') {
    return createError('publicKey', 'Stellar public key is required', 'REQUIRED');
  }
  
  // Basic format check - G followed by 55 alphanumeric characters
  const stellarKeyRegex = /^G[A-Z0-9]{55}$/;
  
  if (!stellarKeyRegex.test(publicKey)) {
    return createError('publicKey', 'Invalid Stellar public key format', 'INVALID_FORMAT');
  }
  
  // TODO: Add checksum validation using stellar-sdk
  // The StrKey library from stellar-sdk can validate the checksum
  
  return null;
}

// ============================================
// Phone Validation
// ============================================

export function validatePhone(phone?: string): ValidationError | null {
  if (!phone) {
    return null; // Phone is optional
  }
  
  if (typeof phone !== 'string') {
    return createError('phone', 'Phone must be a string', 'INVALID_TYPE');
  }
  
  if (!PHONE_REGEX.test(phone)) {
    return createError('phone', 'Invalid phone number format', 'INVALID_FORMAT');
  }
  
  return null;
}

// ============================================
// Voucher Creation Validation
// ============================================

export function validateVoucherCreation(
  request: VoucherCreationRequest
): ValidationResult {
  const errors: ValidationError[] = [];
  
  // Validate amount
  if (request.amount === undefined || request.amount === null) {
    errors.push(createError('amount', 'Amount is required', 'REQUIRED'));
  } else if (typeof request.amount !== 'number') {
    errors.push(createError('amount', 'Amount must be a number', 'INVALID_TYPE'));
  } else if (request.amount <= 0) {
    errors.push(createError('amount', 'Amount must be greater than 0', 'INVALID_VALUE'));
  } else if (request.amount > 10000000) {
    // TODO: Make max amount configurable
    errors.push(createError('amount', 'Amount exceeds maximum allowed', 'EXCEEDS_MAX'));
  } else if (!Number.isFinite(request.amount)) {
    errors.push(createError('amount', 'Amount must be a finite number', 'INFINITE'));
  } else {
    // Check decimal precision based on currency
    const currency = request.currency ?? DEFAULT_CURRENCY;
    const amountStr = request.amount.toString();
    const decimalIndex = amountStr.indexOf('.');
    
    if (decimalIndex !== -1) {
      const decimalPlaces = amountStr.length - decimalIndex - 1;
      const maxDecimals = currency === 'XLM' ? 7 : 2;
      
      if (decimalPlaces > maxDecimals) {
        errors.push(
          createError('amount', `Amount cannot have more than ${maxDecimals} decimal places for ${currency}`, 'INVALID_PRECISION')
        );
      }
    }
  }
  
  // Validate currency
  if (request.currency && !SUPPORTED_CURRENCIES.includes(request.currency)) {
    errors.push(
      createError('currency', `Currency '${request.currency}' is not supported`, 'UNSUPPORTED_CURRENCY')
    );
  }
  
  // Validate expiry
  if (request.expiresInSeconds !== undefined) {
    const expiryHours = request.expiresInSeconds / 3600;
    const expiryMinutes = request.expiresInSeconds / 60;
    
    if (expiryMinutes < MIN_VOUCHER_EXPIRY_MINUTES) {
      errors.push(
        createError('expiresInSeconds', `Minimum expiry is ${MIN_VOUCHER_EXPIRY_MINUTES} minutes`, 'EXPIRES_TOO_SOON')
      );
    }
    
    if (expiryHours > MAX_VOUCHER_EXPIRY_HOURS) {
      errors.push(
        createError('expiresInSeconds', `Maximum expiry is ${MAX_VOUCHER_EXPIRY_HOURS} hours`, 'EXPIRES_TOO_LATE')
      );
    }
  }
  
  // Validate description length
  if (request.description && request.description.length > 500) {
    errors.push(createError('description', 'Description must be less than 500 characters', 'TOO_LONG'));
  }
  
  // Validate reference length
  if (request.reference && request.reference.length > 100) {
    errors.push(createError('reference', 'Reference must be less than 100 characters', 'TOO_LONG'));
  }
  
  // Validate tags
  if (request.tags && request.tags.length > 10) {
    errors.push(createError('tags', 'Maximum 10 tags allowed', 'TOO_MANY_TAGS'));
  }
  
  if (request.tags) {
    request.tags.forEach((tag, index) => {
      if (tag.length > 50) {
        errors.push(createError(`tags[${index}]`, `Tag must be less than 50 characters`, 'TAG_TOO_LONG'));
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ============================================
// Login Validation
// ============================================

export function validateLogin(request: LoginRequest): ValidationResult {
  const errors: ValidationError[] = [];
  
  const emailError = validateEmail(request.email);
  if (emailError) {
    errors.push(emailError);
  }
  
  if (!request.password) {
    errors.push(createError('password', 'Password is required', 'REQUIRED'));
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ============================================
// Register Validation
// ============================================

export function validateRegister(request: RegisterRequest): ValidationResult {
  const errors: ValidationError[] = [];
  
  const emailError = validateEmail(request.email);
  if (emailError) {
    errors.push(emailError);
  }
  
  const passwordErrors = validatePassword(request.password);
  errors.push(...passwordErrors);
  
  const publicKeyError = validateStellarPublicKey(request.publicKey);
  if (publicKeyError) {
    errors.push(publicKeyError);
  }
  
  if (request.firstName && request.firstName.length > 100) {
    errors.push(createError('firstName', 'First name must be less than 100 characters', 'TOO_LONG'));
  }
  
  if (request.lastName && request.lastName.length > 100) {
    errors.push(createError('lastName', 'Last name must be less than 100 characters', 'TOO_LONG'));
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ============================================
// Voucher Code Validation
// ============================================

export function validateVoucherCode(code: string): ValidationError | null {
  if (!code || typeof code !== 'string') {
    return createError('code', 'Voucher code is required', 'REQUIRED');
  }
  
  const upperCode = code.toUpperCase();
  
  if (upperCode.length !== VOUCHER_CODE_LENGTH) {
    return createError('code', `Voucher code must be ${VOUCHER_CODE_LENGTH} characters`, 'INVALID_LENGTH');
  }
  
  for (const char of upperCode) {
    if (!VOUCHER_CODE_CHARSET.includes(char)) {
      return createError('code', 'Voucher code contains invalid characters', 'INVALID_CHARACTERS');
    }
  }
  
  return null;
}

// ============================================
// Amount Validation
// ============================================

export function validateAmount(amount: unknown, currency?: string): ValidationError | null {
  if (amount === undefined || amount === null) {
    return createError('amount', 'Amount is required', 'REQUIRED');
  }
  
  if (typeof amount !== 'number') {
    return createError('amount', 'Amount must be a number', 'INVALID_TYPE');
  }
  
  if (amount <= 0) {
    return createError('amount', 'Amount must be greater than 0', 'INVALID_VALUE');
  }
  
  if (!Number.isFinite(amount)) {
    return createError('amount', 'Amount must be a finite number', 'INFINITE');
  }
  
  if (currency && !SUPPORTED_CURRENCIES.includes(currency)) {
    return createError('currency', `Currency '${currency}' is not supported`, 'UNSUPPORTED_CURRENCY');
  }
  
  return null;
}

// ============================================
// Pagination Validation
// ============================================

export function validatePagination(
  page?: number,
  limit?: number
): ValidationResult {
  const errors: ValidationError[] = [];
  
  if (page !== undefined) {
    if (!Number.isInteger(page) || page < 1) {
      errors.push(createError('page', 'Page must be a positive integer', 'INVALID_VALUE'));
    }
  }
  
  if (limit !== undefined) {
    if (!Number.isInteger(limit) || limit < 1) {
      errors.push(createError('limit', 'Limit must be a positive integer', 'INVALID_VALUE'));
    } else if (limit > 100) {
      errors.push(createError('limit', 'Limit cannot exceed 100', 'EXCEEDS_MAX'));
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ============================================
// URL Validation
// ============================================

export function validateUrl(url: string | undefined, fieldName: string = 'url'): ValidationError | null {
  if (!url) {
    return null; // Optional
  }
  
  try {
    new URL(url);
    return null;
  } catch {
    return createError(fieldName, 'Invalid URL format', 'INVALID_FORMAT');
  }
}

// ============================================
// Date Validation
// ============================================

export function validateDate(date: Date | string | undefined, fieldName: string = 'date'): ValidationError | null {
  if (!date) {
    return null; // Optional
  }
  
  const parsed = new Date(date);
  
  if (isNaN(parsed.getTime())) {
    return createError(fieldName, 'Invalid date format', 'INVALID_FORMAT');
  }
  
  return null;
}

// ============================================
// Sanitize Input
// ============================================

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

// ============================================
// Combined Validators
// ============================================

export const Validators = {
  email: validateEmail,
  password: validatePassword,
  stellarPublicKey: validateStellarPublicKey,
  phone: validatePhone,
  voucherCreation: validateVoucherCreation,
  login: validateLogin,
  register: validateRegister,
  voucherCode: validateVoucherCode,
  amount: validateAmount,
  pagination: validatePagination,
  url: validateUrl,
  date: validateDate,
  sanitize: sanitizeInput,
};