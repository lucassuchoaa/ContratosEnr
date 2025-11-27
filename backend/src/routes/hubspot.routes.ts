import { Router } from 'express';
import { hubspotController } from '../controllers/hubspot.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { checkPermission } from '../middleware/permissionMiddleware';

const router = Router();

/**
 * POST /api/hubspot/config
 * Salvar configuração de API key
 * Sem autenticação para desenvolvimento
 */
router.post(
  '/config',
  hubspotController.saveConfig.bind(hubspotController)
);

/**
 * GET /api/hubspot/config
 * Verificar se usuário tem configuração
 * Sem autenticação para desenvolvimento
 */
router.get(
  '/config',
  hubspotController.getConfig.bind(hubspotController)
);

/**
 * POST /api/hubspot/test
 * Testar conexão com HubSpot
 * Sem autenticação para desenvolvimento
 */
router.post(
  '/test',
  hubspotController.testConnection.bind(hubspotController)
);

/**
 * POST /api/hubspot/validate
 * Validar se empresa existe no HubSpot por CNPJ
 * Sem autenticação para desenvolvimento
 */
router.post(
  '/validate',
  hubspotController.validateCompany.bind(hubspotController)
);

/**
 * POST /api/hubspot/interactive-export
 * Exportação interativa com validação
 * Sem autenticação para desenvolvimento
 */
router.post(
  '/interactive-export',
  hubspotController.interactiveExport.bind(hubspotController)
);

/**
 * GET /api/hubspot/pipelines
 * Listar pipelines disponíveis
 * Sem autenticação para desenvolvimento
 */
router.get(
  '/pipelines',
  hubspotController.getPipelines.bind(hubspotController)
);

// Rotas que requerem autenticação
router.use(authMiddleware);

/**
 * POST /api/hubspot/export
 * Exportar dados para HubSpot
 * Requer: exportHubspot permission
 */
router.post(
  '/export',
  checkPermission('exportHubspot'),
  hubspotController.exportToHubSpot.bind(hubspotController)
);

export default router;
