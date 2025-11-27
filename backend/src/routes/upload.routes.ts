import { Router } from 'express';
import { uploadController } from '../controllers/upload.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { checkPermission } from '../middleware/permissionMiddleware';
import { uploadSpreadsheetMiddleware } from '../middleware/uploadSpreadsheet';

const router = Router();

// Todas as rotas requerem autenticação
router.use(authMiddleware);

/**
 * POST /api/upload/spreadsheet
 * Upload e processamento de planilha
 * Requer: cnpjQuery permission
 */
router.post(
  '/spreadsheet',
  checkPermission('cnpjQuery'),
  uploadSpreadsheetMiddleware.single('file'),
  uploadController.uploadSpreadsheet.bind(uploadController)
);

/**
 * GET /api/upload/status/:queryId
 * Verificar status de processamento
 */
router.get(
  '/status/:queryId',
  uploadController.getProcessingStatus.bind(uploadController)
);

export default router;
