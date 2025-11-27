import { Request, Response } from 'express';
import { prisma } from '../config';
import { logger } from '../utils/logger';

export class AdminController {
  /**
   * Pré-aprovar email para cadastro
   * POST /api/admin/pre-approve
   */
  async preApproveEmail(req: Request, res: Response): Promise<void> {
    try {
      const { email, roleId } = req.body;
      const adminId = (req as any).user?.id;

      if (!email || !roleId) {
        res.status(400).json({ error: 'Email e roleId são obrigatórios' });
        return;
      }

      // Verificar se role existe
      const role = await prisma.role.findUnique({ where: { id: roleId } });
      if (!role) {
        res.status(404).json({ error: 'Role não encontrada' });
        return;
      }

      // Verificar se email já está pré-aprovado
      const existing = await prisma.preApprovedEmail.findUnique({
        where: { email },
      });

      if (existing && !existing.used) {
        res.status(409).json({ error: 'Email já pré-aprovado' });
        return;
      }

      // Criar pré-aprovação
      const preApproval = await prisma.preApprovedEmail.create({
        data: {
          email,
          roleId,
          createdById: adminId,
        },
        include: {
          createdBy: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });

      logger.info(`Email ${email} pré-aprovado por ${adminId}`);

      res.status(201).json({
        success: true,
        data: preApproval,
      });
    } catch (error: any) {
      logger.error('Erro ao pré-aprovar email:', error);
      res.status(500).json({ error: 'Erro ao pré-aprovar email' });
    }
  }

  /**
   * Listar emails pré-aprovados
   * GET /api/admin/pre-approvals
   */
  async listPreApprovals(req: Request, res: Response): Promise<void> {
    try {
      const { used, page = 1, limit = 20 } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      const where: any = {};
      if (used !== undefined) {
        where.used = used === 'true';
      }

      const [preApprovals, total] = await Promise.all([
        prisma.preApprovedEmail.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: Number(limit),
          include: {
            createdBy: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        }),
        prisma.preApprovedEmail.count({ where }),
      ]);

      res.status(200).json({
        data: preApprovals,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error: any) {
      logger.error('Erro ao listar pré-aprovações:', error);
      res.status(500).json({ error: 'Erro ao listar pré-aprovações' });
    }
  }

  /**
   * Listar todos os usuários
   * GET /api/admin/users
   */
  async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const { roleId, isActive, page = 1, limit = 20 } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      const where: any = {};
      if (roleId) where.roleId = roleId as string;
      if (isActive !== undefined) where.isActive = isActive === 'true';

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: Number(limit),
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            approved: true,
            isActive: true,
            lastLoginAt: true,
            createdAt: true,
            role: {
              select: {
                id: true,
                name: true,
                level: true,
              },
            },
          },
        }),
        prisma.user.count({ where }),
      ]);

      res.status(200).json({
        data: users,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error: any) {
      logger.error('Erro ao listar usuários:', error);
      res.status(500).json({ error: 'Erro ao listar usuários' });
    }
  }

  /**
   * Atualizar role de um usuário
   * PUT /api/admin/users/:id/role
   */
  async updateUserRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { roleId } = req.body;
      const adminId = (req as any).user?.id;

      if (!roleId) {
        res.status(400).json({ error: 'roleId é obrigatório' });
        return;
      }

      // Não permitir alterar próprio role
      if (id === adminId) {
        res.status(403).json({ error: 'Não é possível alterar sua própria role' });
        return;
      }

      // Verificar se role existe
      const role = await prisma.role.findUnique({ where: { id: roleId } });
      if (!role) {
        res.status(404).json({ error: 'Role não encontrada' });
        return;
      }

      // Atualizar usuário
      const updatedUser = await prisma.user.update({
        where: { id },
        data: { roleId },
        include: {
          role: {
            select: {
              id: true,
              name: true,
              level: true,
            },
          },
        },
      });

      logger.info(`Role do usuário ${id} alterada para ${roleId} por ${adminId}`);

      res.status(200).json({
        success: true,
        data: updatedUser,
      });
    } catch (error: any) {
      logger.error('Erro ao atualizar role do usuário:', error);
      res.status(500).json({ error: 'Erro ao atualizar role' });
    }
  }

  /**
   * Ativar/Desativar usuário
   * PUT /api/admin/users/:id/status
   */
  async updateUserStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const adminId = (req as any).user?.id;

      if (typeof isActive !== 'boolean') {
        res.status(400).json({ error: 'isActive deve ser boolean' });
        return;
      }

      // Não permitir desativar próprio usuário
      if (id === adminId) {
        res.status(403).json({ error: 'Não é possível desativar sua própria conta' });
        return;
      }

      const updatedUser = await prisma.user.update({
        where: { id },
        data: { isActive },
      });

      logger.info(`Usuário ${id} ${isActive ? 'ativado' : 'desativado'} por ${adminId}`);

      res.status(200).json({
        success: true,
        data: updatedUser,
      });
    } catch (error: any) {
      logger.error('Erro ao atualizar status do usuário:', error);
      res.status(500).json({ error: 'Erro ao atualizar status' });
    }
  }

  /**
   * Listar todas as roles
   * GET /api/admin/roles
   */
  async listRoles(req: Request, res: Response): Promise<void> {
    try {
      const roles = await prisma.role.findMany({
        where: { isActive: true },
        orderBy: { level: 'asc' },
        include: {
          _count: {
            select: { users: true },
          },
        },
      });

      // Parse permissions JSON
      const rolesWithParsedPermissions = roles.map(role => ({
        ...role,
        permissions: JSON.parse(role.permissions),
      }));

      res.status(200).json({
        data: rolesWithParsedPermissions,
      });
    } catch (error: any) {
      logger.error('Erro ao listar roles:', error);
      res.status(500).json({ error: 'Erro ao listar roles' });
    }
  }

  /**
   * Buscar logs de integração
   * GET /api/admin/logs
   */
  async getLogs(req: Request, res: Response): Promise<void> {
    try {
      const { service, status, page = 1, limit = 50 } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      const where: any = {};
      if (service) where.service = service as string;
      if (status) where.status = status as string;

      const [logs, total] = await Promise.all([
        prisma.integrationLog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: Number(limit),
        }),
        prisma.integrationLog.count({ where }),
      ]);

      res.status(200).json({
        data: logs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error: any) {
      logger.error('Erro ao buscar logs:', error);
      res.status(500).json({ error: 'Erro ao buscar logs' });
    }
  }

  /**
   * Estatísticas gerais do sistema
   * GET /api/admin/stats
   */
  async getSystemStats(req: Request, res: Response): Promise<void> {
    try {
      const [
        totalUsers,
        activeUsers,
        totalQueries,
        queriesThisMonth,
        preApprovalsUnused,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { isActive: true } }),
        prisma.cNPJQuery.count(),
        prisma.cNPJQuery.count({
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
        }),
        prisma.preApprovedEmail.count({ where: { used: false } }),
      ]);

      // Consultas por role
      const usersByRole = await prisma.user.groupBy({
        by: ['roleId'],
        _count: true,
      });

      const roleDetails = await prisma.role.findMany({
        select: { id: true, name: true },
      });

      const usersByRoleName = usersByRole.map(item => {
        const role = roleDetails.find(r => r.id === item.roleId);
        return {
          role: role?.name || 'Unknown',
          count: item._count,
        };
      });

      res.status(200).json({
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers,
          byRole: usersByRoleName,
        },
        queries: {
          total: totalQueries,
          thisMonth: queriesThisMonth,
        },
        preApprovals: {
          unused: preApprovalsUnused,
        },
      });
    } catch (error: any) {
      logger.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({ error: 'Erro ao buscar estatísticas' });
    }
  }

  /**
   * Deletar pré-aprovação não utilizada
   * DELETE /api/admin/pre-approvals/:id
   */
  async deletePreApproval(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const preApproval = await prisma.preApprovedEmail.findUnique({
        where: { id },
      });

      if (!preApproval) {
        res.status(404).json({ error: 'Pré-aprovação não encontrada' });
        return;
      }

      if (preApproval.used) {
        res.status(400).json({ error: 'Não é possível deletar pré-aprovação já utilizada' });
        return;
      }

      await prisma.preApprovedEmail.delete({ where: { id } });

      logger.info(`Pré-aprovação ${id} deletada`);

      res.status(200).json({ success: true });
    } catch (error: any) {
      logger.error('Erro ao deletar pré-aprovação:', error);
      res.status(500).json({ error: 'Erro ao deletar pré-aprovação' });
    }
  }
}

export const adminController = new AdminController();
