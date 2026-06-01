/**
 * StreetRelay Backend API
 * Main entry point
 */

import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { logger } from './utils/logger';
import { prisma } from './database/prisma';
import { redis } from './database/redis';
import { startJobProcessor } from './services/jobProcessor';
import { initializeWebSocket } from './websocket/server';

const PORT = process.env.APP_PORT || 3001;

async function bootstrap() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected successfully');

    // Test Redis connection
    await redis.ping();
    logger.info('Redis connected successfully');

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`API Version: v1`);
    });

    // Initialize WebSocket
    initializeWebSocket(server);
    logger.info('WebSocket server initialized');

    // Start job processor
    startJobProcessor();
    logger.info('Job processor started');

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Shutting down gracefully...`);
      
      try {
        // Stop accepting new connections
        server.close();
        
        // Close database connections
        await prisma.$disconnect();
        logger.info('Database connections closed');
        
        // Close Redis connection
        await redis.quit();
        logger.info('Redis connection closed');
        
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();

export default app;