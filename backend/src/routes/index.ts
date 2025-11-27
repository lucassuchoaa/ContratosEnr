import { Router } from 'express';
import CompanyController from '../controllers/CompanyController';
import ContractController from '../controllers/ContractController';
import WebhookController from '../controllers/WebhookController';
import AuthController from '../controllers/AuthController';
import AdminContractController from '../controllers/AdminContractController';
import TemplateController from '../controllers/TemplateController';
import { authMiddleware } from '../middleware/authMiddleware';
import { uploadMiddleware } from '../middleware/upload';

// === NOVAS ROTAS - Sistema de Consulta CNPJ ===
import cnpjQueryRoutes from './cnpjQuery.routes';
import adminRoutes from './admin.routes';
import hubspotRoutes from './hubspot.routes';
import uploadRoutes from './upload.routes';
import settingsRoutes from './settings.routes';

const router = Router();

// Auth routes (públicas)
router.post('/auth/login', AuthController.login);
router.post('/auth/refresh', AuthController.refresh);
router.post('/auth/logout', AuthController.logout);
router.get('/auth/me', authMiddleware, AuthController.me);

// Admin routes (protegidas)
router.get('/admin/contracts', authMiddleware, AdminContractController.list);
router.get('/admin/contracts/stats', authMiddleware, AdminContractController.stats);
router.get('/admin/contracts/:id', authMiddleware, AdminContractController.getById);
router.put('/admin/contracts/:id', authMiddleware, AdminContractController.update);

// Template routes (Admin - protected)
router.post(
  '/admin/templates',
  authMiddleware,
  uploadMiddleware.single('file'),
  TemplateController.upload
);
router.get('/admin/templates', authMiddleware, TemplateController.list);
router.get('/admin/templates/:id', authMiddleware, TemplateController.getById);
router.delete('/admin/templates/:id', authMiddleware, TemplateController.delete);
router.patch('/admin/templates/:id/toggle', authMiddleware, TemplateController.toggleActive);

// Variables (Public)
router.get('/variables', TemplateController.getAvailableVariables);

// Rotas de empresa
router.get('/company/search/:cnpj', CompanyController.searchByCNPJ);

// Rotas de contrato
router.post('/contracts', ContractController.create);
router.get('/contracts', ContractController.list);
router.get('/contracts/:id', ContractController.getById);
router.post('/contracts/send-clicksign', ContractController.sendToClickSign);

// Webhooks
router.post('/webhooks/clicksign', WebhookController.clicksign);

// === NOVAS ROTAS - Sistema de Consulta CNPJ ===
router.use('/cnpj-query', cnpjQueryRoutes);
router.use('/admin', adminRoutes);
router.use('/hubspot', hubspotRoutes);
router.use('/upload', uploadRoutes);
router.use('/settings', settingsRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
