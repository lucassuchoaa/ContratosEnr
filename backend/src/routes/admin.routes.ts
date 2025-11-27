import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { requireSuperAdmin, requireAdmin, checkPermission } from '../middleware/permissionMiddleware';

const router = Router();

// Todas as rotas requerem autenticação
router.use(authMiddleware);

/**
 * POST /api/admin/pre-approve
 * Pré-aprovar email para cadastro
 * Requer: preApproveUsers permission
 */
router.post(
  '/pre-approve',
  checkPermission('preApproveUsers'),
  adminController.preApproveEmail.bind(adminController)
);

/**
 * GET /api/admin/pre-approvals
 * Listar pré-aprovações
 * Requer: Admin ou superior
 */
router.get(
  '/pre-approvals',
  requireAdmin,
  adminController.listPreApprovals.bind(adminController)
);

/**
 * DELETE /api/admin/pre-approvals/:id
 * Deletar pré-aprovação não utilizada
 * Requer: preApproveUsers permission
 */
router.delete(
  '/pre-approvals/:id',
  checkPermission('preApproveUsers'),
  adminController.deletePreApproval.bind(adminController)
);

/**
 * GET /api/admin/users
 * Listar usuários
 * Requer: userManagement permission
 */
router.get(
  '/users',
  checkPermission('userManagement'),
  adminController.listUsers.bind(adminController)
);

/**
 * PUT /api/admin/users/:id/role
 * Alterar role de um usuário
 * Requer: userManagement permission
 */
router.put(
  '/users/:id/role',
  checkPermission('userManagement'),
  adminController.updateUserRole.bind(adminController)
);

/**
 * PUT /api/admin/users/:id/status
 * Ativar/Desativar usuário
 * Requer: userManagement permission
 */
router.put(
  '/users/:id/status',
  checkPermission('userManagement'),
  adminController.updateUserStatus.bind(adminController)
);

/**
 * GET /api/admin/roles
 * Listar todas as roles
 * Requer: Admin ou superior
 */
router.get(
  '/roles',
  requireAdmin,
  adminController.listRoles.bind(adminController)
);

/**
 * GET /api/admin/logs
 * Buscar logs de integração
 * Requer: viewLogs permission
 */
router.get(
  '/logs',
  checkPermission('viewLogs'),
  adminController.getLogs.bind(adminController)
);

/**
 * GET /api/admin/stats
 * Estatísticas gerais do sistema
 * Requer: SuperAdmin
 */
router.get(
  '/stats',
  requireSuperAdmin,
  adminController.getSystemStats.bind(adminController)
);

export default router;
