/**
 * Request Logging Middleware
 */

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] as string || uuidv4();
  
  // Add request ID to response headers
  res.setHeader('X-Request-ID', requestId);
  
  // Add request ID to request object for downstream use
  (req as any).requestId = requestId;
  
  // Log when response finishes
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('user-agent'),
      ip: req.ip,
      timestamp: new Date().toISOString(),
    };
    
    // Log at appropriate level based on status code
    if (res.statusCode >= 500) {
      console.error('[ERROR]', logData);
    } else if (res.statusCode >= 400) {
      console.warn('[WARN]', logData);
    } else {
      console.info('[INFO]', logData);
    }
  });
  
  next();
};