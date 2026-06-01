/**
 * Utility functions for StreetRelay
 */

import { VoucherCreationRequest, Voucher, VoucherStatus, QRCodePayload, QRCodeType } from '../types';
import {
  VOUCHER_CODE_LENGTH,
  VOUCHER_CODE_CHARSET,
  SIGNATURE_VERSION,
  DEFAULT_CURRENCY,
  DEFAULT_VOUCHER_EXPIRY_HOURS,
  QR_CODE_VERSION,
} from '../constants';

/**
 * Generate a unique voucher code
 */
export function generateVoucherCode(length: number = VOUCHER_CODE_LENGTH): string {
  let code = '';
  const charsetLength = VOUCHER_CODE_CHARSET.length;
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charsetLength);
    code += VOUCHER_CODE_CHARSET[randomIndex];
  }
  
  return code;
}

/**
 * Generate a cryptographically secure random nonce
 * TODO: Consider using Web Crypto API for better security in browser environments
 */
export function generateNonce(length: number = 32): string {
  const chars = '0123456789abcdef';
  let nonce = '';
  
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      nonce += chars[array[i] % chars.length];
    }
  } else {
    // Fallback for environments without crypto API
    for (let i = 0; i < length; i++) {
      nonce += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  
  return nonce;
}

/**
 * Create a voucher object from creation request
 */
export function createVoucher(
  request: VoucherCreationRequest,
  senderId: string,
  senderPublicKey: string,
  signature: string
): Voucher {
  const expiresInSeconds = request.expiresInSeconds ?? DEFAULT_VOUCHER_EXPIRY_HOURS * 3600;
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
  
  return {
    id: generateId(),
    code: generateVoucherCode(),
    amount: request.amount,
    currency: request.currency ?? DEFAULT_CURRENCY,
    senderPublicKey,
    senderId,
    signature,
    signatureVersion: SIGNATURE_VERSION,
    nonce: generateNonce(),
    expiresAt,
    status: VoucherStatus.PENDING,
    metadata: {
      description: request.description,
      reference: request.reference,
      category: request.category,
      tags: request.tags,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Generate a unique ID (simplified version - consider using nanoid or uuid in production)
 */
export function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomPart}`;
}

/**
 * Encode data to base64 (cross-environment compatible)
 */
export function encodeBase64(data: string): string {
  if (typeof btoa !== 'undefined') {
    return btoa(data);
  }
  return Buffer.from(data).toString('base64');
}

/**
 * Decode base64 data (cross-environment compatible)
 */
export function decodeBase64(data: string): string {
  if (typeof atob !== 'undefined') {
    return atob(data);
  }
  return Buffer.from(data, 'base64').toString('utf-8');
}

/**
 * Create a QR code payload from voucher data
 */
export function createQRCodePayload(voucher: Voucher): QRCodePayload {
  const voucherData = {
    id: voucher.id,
    code: voucher.code,
    amount: voucher.amount,
    currency: voucher.currency,
    senderPublicKey: voucher.senderPublicKey,
    signature: voucher.signature,
    expiresAt: voucher.expiresAt.toISOString(),
    nonce: voucher.nonce,
  };
  
  return {
    v: QR_CODE_VERSION,
    t: QRCodeType.VOUCHER,
    d: encodeBase64(JSON.stringify(voucherData)),
    s: voucher.signature,
  };
}

/**
 * Parse QR code payload
 */
export function parseQRCodePayload(payload: string): QRCodePayload | null {
  try {
    const parsed = JSON.parse(payload) as QRCodePayload;
    
    if (!parsed.v || !parsed.t || !parsed.d) {
      return null;
    }
    
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Extract voucher data from QR code payload
 */
export function extractVoucherFromPayload(payload: QRCodePayload): Record<string, unknown> | null {
  try {
    const decoded = decodeBase64(payload.d);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

/**
 * Check if a date is in the past (expired)
 */
export function isExpired(date: Date): boolean {
  return new Date() > date;
}

/**
 * Format amount for display
 */
export function formatAmount(amount: number, currency: string = DEFAULT_CURRENCY): string {
  // XLM uses 7 decimal places
  if (currency === 'XLM') {
    return `${amount.toFixed(7)} ${currency}`;
  }
  
  // Other currencies typically use 2 decimal places
  return `${amount.toFixed(2)} ${currency}`;
}

/**
 * Parse amount from string input
 */
export function parseAmount(amountStr: string): number {
  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) {
    throw new Error('Invalid amount');
  }
  return amount;
}

/**
 * Sleep utility for delays/retries
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 * TODO: Consider adding jitter to prevent thundering herd
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 1000,
  backoffMultiplier: number = 2
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxRetries - 1) {
        const delay = baseDelayMs * Math.pow(backoffMultiplier, attempt);
        await sleep(delay);
      }
    }
  }
  
  throw lastError!;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Deep clone an object (simple implementation)
 * TODO: Consider using structuredClone for better performance and security
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if object is empty
 */
export function isEmpty(obj: Record<string, unknown>): boolean {
  return Object.keys(obj).length === 0;
}

/**
 * Sanitize string for safe display
 */
export function sanitizeString(str: string): string {
  const map: Record<string, string> = {
    '&': '&',
    '<': '<',
    '>': '>',
    '"': '"',
    "'": '&#039;',
  };
  return str.replace(/[&<>"']/g, char => map[char]);
}

/**
 * Validate Stellar public key format
 * TODO: Implement proper Stellar key validation using stellar-sdk
 */
export function isValidStellarPublicKey(key: string): boolean {
  // Basic format check - G followed by 55 alphanumeric characters
  const stellarKeyRegex = /^G[A-Z0-9]{55}$/;
  return stellarKeyRegex.test(key);
}

/**
 * Calculate time remaining until expiration
 */
export function getTimeUntilExpiry(expiresAt: Date): {
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
} {
  const now = new Date();
  const diff = expiresAt.getTime() - now.getTime();
  
  if (diff <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  return { hours, minutes, seconds, isExpired: false };
}

/**
 * Group array by key
 */
export function groupBy<T>(
  array: T[],
  keyFn: (item: T) => string
): Record<string, T[]> {
  return array.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

/**
 * Format date for display
 */
export function formatDate(date: Date, locale: string = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Generate a hash from string (simple implementation)
 * TODO: Use proper cryptographic hash function for security-sensitive operations
 */
export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}