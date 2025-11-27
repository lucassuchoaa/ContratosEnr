import dotenv from 'dotenv';
import path from 'path';
import { PrismaClient } from '@prisma/client';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3002', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5174',

  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },

  auth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
    secret: process.env.NEXTAUTH_SECRET || 'your-nextauth-secret-change-in-production',
    url: process.env.NEXTAUTH_URL || 'http://localhost:3002',
  },

  clicksign: {
    apiKey: process.env.CLICKSIGN_API_KEY || '',
    baseUrl: process.env.CLICKSIGN_BASE_URL || 'https://api.clicksign.com/v3',
    webhookSecret: process.env.CLICKSIGN_WEBHOOK_SECRET || '',
  },

  hubspot: {
    apiKey: process.env.HUBSPOT_API_KEY || '',
    baseUrl: process.env.HUBSPOT_BASE_URL || 'https://api.hubapi.com',
  },

  brasilApi: {
    baseUrl: process.env.BRASILAPI_BASE_URL || 'https://brasilapi.com.br/api',
  },

  // APIs para enriquecimento de dados CNPJ
  dataEnrichment: {
    googleSearchApiKey: process.env.GOOGLE_SEARCH_API_KEY || '',
    googleSearchEngineId: process.env.GOOGLE_SEARCH_ENGINE_ID || '',
  },

  storage: {
    tempFilesDir: path.resolve(process.env.TEMP_FILES_DIR || './temp'),
    contractsDir: path.resolve(process.env.CONTRACTS_DIR || './contracts'),
    uploadsDir: path.resolve(process.env.UPLOADS_DIR || './uploads'),
  },

  security: {
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    webhookSignatureSecret: process.env.WEBHOOK_SIGNATURE_SECRET || 'webhook-secret',
    encryptionKey: process.env.ENCRYPTION_KEY || 'your-encryption-key-32-chars-long',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  cnpjQuery: {
    cacheExpirationHours: parseInt(process.env.CNPJ_CACHE_HOURS || '24', 10),
    batchSize: parseInt(process.env.CNPJ_BATCH_SIZE || '50', 10),
    maxConcurrent: parseInt(process.env.CNPJ_MAX_CONCURRENT || '5', 10),
  },
};

// Prisma Client Singleton
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: config.env === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (config.env !== 'production') globalForPrisma.prisma = prisma;

export default config;
