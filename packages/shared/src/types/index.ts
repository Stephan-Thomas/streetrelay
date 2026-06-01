/**
 * Core type definitions for StreetRelay
 */

// ============================================
// User Types
// ============================================

export interface User {
  id: string;
  email: string;
  publicKey: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
  isVerified: boolean;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export enum UserRole {
  USER = 'user',
  VENDOR = 'vendor',
  ADMIN = 'admin',
}

export interface UserProfile {
  userId: string;
  businessName?: string;
  businessAddress?: string;
  businessCategory?: string;
  taxId?: string;
  bio?: string;
  website?: string;
  socialLinks?: SocialLinks;
  preferences: UserPreferences;
}

export interface SocialLinks {
  twitter?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
}

export interface UserPreferences {
  language: string;
  currency: string;
  timezone: string;
  notifications: NotificationPreferences;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  voucherReceived: boolean;
  voucherRedeemed: boolean;
  voucherExpired: boolean;
}

// ============================================
// Voucher Types
// ============================================

export interface Voucher {
  id: string;
  code: string;
  amount: number;
  currency: string;
  senderPublicKey: string;
  senderId: string;
  recipientPublicKey?: string;
  recipientId?: string;
  signature: string;
  signatureVersion: string;
  nonce: string;
  expiresAt: Date;
  status: VoucherStatus;
  metadata?: VoucherMetadata;
  createdAt: Date;
  updatedAt: Date;
  redeemedAt?: Date;
  redeemedBy?: string;
  redemptionTxHash?: string;
  stellarTxHash?: string;
}

export enum VoucherStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REDEEMED = 'redeemed',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export interface VoucherMetadata {
  description?: string;
  reference?: string;
  category?: string;
  tags?: string[];
  location?: Location;
  deviceInfo?: DeviceInfo;
}

export interface VoucherCreationRequest {
  amount: number;
  currency?: string;
  expiresInSeconds?: number;
  description?: string;
  reference?: string;
  category?: string;
  tags?: string[];
}

export interface VoucherVerificationResult {
  isValid: boolean;
  voucher?: Voucher;
  errors: string[];
  warnings: string[];
}

// ============================================
// Transaction Types
// ============================================

export interface Transaction {
  id: string;
  hash: string;
  type: TransactionType;
  amount: number;
  currency: string;
  fromPublicKey: string;
  toPublicKey: string;
  status: TransactionStatus;
  memo?: string;
  stellarTxHash?: string;
  fee: number;
  createdAt: Date;
  confirmedAt?: Date;
  metadata?: TransactionMetadata;
}

export enum TransactionType {
  VOUCHER_CREATE = 'voucher_create',
  VOUCHER_REDEEM = 'voucher_redeem',
  DIRECT_PAYMENT = 'direct_payment',
  WITHDRAWAL = 'withdrawal',
  DEPOSIT = 'deposit',
}

export enum TransactionStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
  REVERSED = 'reversed',
}

export interface TransactionMetadata {
  voucherId?: string;
  batchId?: string;
  retryCount?: number;
  errorCode?: string;
  errorMessage?: string;
}

// ============================================
// Wallet Types
// ============================================

export interface Wallet {
  id: string;
  userId: string;
  publicKey: string;
  // TODO: Never store private keys on server
  // This should only be used for public key reference
  // Private keys should be stored client-side only
  network: StellarNetwork;
  balance: number;
  sequence: string;
  homeDomain?: string;
  thresholds?: WalletThresholds;
  flags?: WalletFlags;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletThresholds {
  lowThreshold: number;
  medThreshold: number;
  highThreshold: number;
}

export interface WalletFlags {
  authRequired: boolean;
  authRevocable: boolean;
  authImmutable: boolean;
}

export enum StellarNetwork {
  MAINNET = 'public',
  TESTNET = 'testnet',
  FUTURENET = 'futurenet',
}

// ============================================
// QR Code Types
// ============================================

export interface QRCodeData {
  type: QRCodeType;
  data: string;
  version?: string;
}

export enum QRCodeType {
  VOUCHER = 'voucher',
  PAYMENT = 'payment',
  WALLET = 'wallet',
}

export interface QRCodePayload {
  v: string; // version
  t: QRCodeType; // type
  d: string; // data (base64 encoded voucher or payment data)
  s?: string; // signature
}

// ============================================
// Offline Sync Types
// ============================================

export interface OfflineVoucher {
  localId: string;
  voucherData: string; // JSON stringified voucher
  signature: string;
  synced: boolean;
  syncAttempts: number;
  lastSyncAttempt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SyncQueue {
  id: string;
  type: SyncOperationType;
  payload: Record<string, unknown>;
  status: SyncStatus;
  priority: number;
  retryCount: number;
  maxRetries: number;
  error?: string;
  createdAt: Date;
  processedAt?: Date;
}

export enum SyncOperationType {
  VOUCHER_CREATE = 'voucher_create',
  VOUCHER_REDEEM = 'voucher_redeem',
  VOUCHER_VERIFY = 'voucher_verify',
  BALANCE_UPDATE = 'balance_update',
}

export enum SyncStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  RETRYING = 'retrying',
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
  timestamp: string;
  requestId: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  stack?: string;
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: Required<ApiMeta>;
}

// ============================================
// Authentication Types
// ============================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  publicKey: string;
  firstName?: string;
  lastName?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// ============================================
// WebSocket Types
// ============================================

export interface WebSocketMessage {
  type: WebSocketMessageType;
  payload: unknown;
  timestamp: string;
  requestId?: string;
}

export enum WebSocketMessageType {
  VOUCHER_RECEIVED = 'voucher_received',
  VOUCHER_REDEEMED = 'voucher_redeemed',
  TRANSACTION_CONFIRMED = 'transaction_confirmed',
  SYNC_STATUS = 'sync_status',
  ERROR = 'error',
}

// ============================================
// Analytics Types
// ============================================

export interface AnalyticsEvent {
  event: string;
  userId?: string;
  properties?: Record<string, unknown>;
  timestamp: Date;
  sessionId?: string;
}

export interface VendorAnalytics {
  vendorId: string;
  totalVouchersReceived: number;
  totalVouchersRedeemed: number;
  totalAmountReceived: number;
  averageVoucherAmount: number;
  redemptionRate: number;
  period: AnalyticsPeriod;
}

export enum AnalyticsPeriod {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}

// ============================================
// Location Types
// ============================================

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  country?: string;
  accuracy?: number;
}

// ============================================
// Device Types
// ============================================

export interface DeviceInfo {
  deviceId: string;
  platform: string;
  os: string;
  browser?: string;
  appVersion?: string;
  userAgent?: string;
}

// ============================================
// Queue Types
// ============================================

export interface Job {
  id: string;
  type: JobType;
  data: Record<string, unknown>;
  status: JobStatus;
  priority: number;
  attempts: number;
  maxAttempts: number;
  delay: number;
  backoff: BackoffStrategy;
  error?: string;
  result?: unknown;
  scheduledAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
}

export enum JobType {
  VOUCHER_REDEMPTION = 'voucher_redemption',
  STELLAR_TRANSACTION = 'stellar_transaction',
  NOTIFICATION = 'notification',
  CLEANUP = 'cleanup',
  SYNC = 'sync',
}

export enum JobStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  FAILED = 'failed',
  DELAYED = 'delayed',
  CANCELLED = 'cancelled',
}

export interface BackoffStrategy {
  type: 'fixed' | 'exponential' | 'linear';
  delay: number;
  maxDelay?: number;
}