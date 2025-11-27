import { Router } from 'express';
import { cnpjQueryController } from '../controllers/cnpjQuery.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { checkPermission } from '../middleware/permissionMiddleware';

const router = Router();

// Todas as rotas requerem autenticação - TEMPORARILY DISABLED
// router.use(authMiddleware);

/**
 * POST /api/cnpj-query/search
 * Consultar CNPJs (um ou múltiplos)
 */
router.post(
  '/search',
  // checkPermission('cnpjQuery'), // TEMPORARILY DISABLED
  cnpjQueryController.search.bind(cnpjQueryController)
);

/**
 * POST /api/cnpj-query/export/excel
 * Exportar resultados para Excel
 */
router.post(
  '/export/excel',
  // checkPermission('exportExcel'), // TEMPORARILY DISABLED
  cnpjQueryController.exportExcel.bind(cnpjQueryController)
);

/**
 * GET /api/cnpj-query/template
 * Download template de planilha para upload
 */
router.get(
  '/template',
  cnpjQueryController.downloadTemplate.bind(cnpjQueryController)
);

/**
 * GET /api/cnpj-query/history
 * Histórico de consultas do usuário
 */
router.get(
  '/history',
  cnpjQueryController.getHistory.bind(cnpjQueryController)
);

/**
 * GET /api/cnpj-query/stats
 * Estatísticas de uso do usuário
 */
router.get(
  '/stats',
  cnpjQueryController.getStats.bind(cnpjQueryController)
);

/**
 * GET /api/cnpj-query/:id
 * Detalhes de uma consulta específica
 */
router.get(
  '/:id',
  cnpjQueryController.getQueryDetails.bind(cnpjQueryController)
);

export default router;
