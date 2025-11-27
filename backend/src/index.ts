import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import 'express-async-errors';
import config from './config';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import logger from './utils/logger';
import fs from 'fs';

const app = express();

// Criar diretórios necessários
if (!fs.existsSync(config.storage.contractsDir)) {
  fs.mkdirSync(config.storage.contractsDir, { recursive: true });
}
if (!fs.existsSync(config.storage.tempFilesDir)) {
  fs.mkdirSync(config.storage.tempFilesDir, { recursive: true });
}
if (!fs.existsSync('logs')) {
  fs.mkdirSync('logs', { recursive: true });
}

// Middlewares de segurança
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Muitas requisições deste IP, por favor tente novamente mais tarde.',
});

app.use('/api', limiter);

// Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging de requisições
app.use((req, res, next) => {
  logger.info('Requisição recebida', {
    method: req.method,
    path: req.path,
    ip: req.ip,
  });
  next();
});

// Rotas
app.use('/api', routes);

// Error handler
app.use(errorHandler);

// Iniciar servidor
app.listen(config.port, () => {
  logger.info(`Servidor rodando na porta ${config.port}`);
  logger.info(`Ambiente: ${config.env}`);
  logger.info(`Frontend URL: ${config.frontendUrl}`);
});

// Tratamento de erros não capturados
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason, promise });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  process.exit(1);
});
