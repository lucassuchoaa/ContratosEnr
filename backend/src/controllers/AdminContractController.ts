import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';

const prisma = new PrismaClient();

class AdminContractController {
  async list(req: AuthRequest, res: Response) {
    try {
      const { page = '1', limit = '10', status, search } = req.query;

      const where: any = {};

      if (status && status !== 'all') {
        where.status = status;
      }

      if (search) {
        where.company = {
          OR: [
            { cnpj: { contains: search as string } },
            { razaoSocial: { contains: search as string, mode: 'insensitive' } },
          ],
        };
      }

      const contracts = await prisma.contract.findMany({
        where,
        include: {
          company: {
            select: {
              id: true,
              cnpj: true,
              razaoSocial: true,
              nomeFantasia: true,
              email: true,
            },
          },
        },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.contract.count({ where });

      res.json({
        contracts,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      });
    } catch (error: any) {
      logger.error('Erro ao listar contratos', { error: error.message });
      res.status(500).json({ error: 'Erro ao listar contratos' });
    }
  }

  async stats(req: AuthRequest, res: Response) {
    try {
      const stats = await prisma.contract.groupBy({
        by: ['status'],
        _count: true,
      });

      const total = await prisma.contract.count();

      const byStatus: Record<string, number> = {};
      stats.forEach((s) => {
        byStatus[s.status] = s._count;
      });

      res.json({
        total,
        byStatus,
      });
    } catch (error: any) {
      logger.error('Erro ao buscar estatísticas', { error: error.message });
      res.status(500).json({ error: 'Erro ao buscar estatísticas' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      const contract = await prisma.contract.findUnique({
        where: { id },
        include: {
          company: true,
        },
      });

      if (!contract) {
        return res.status(404).json({ error: 'Contrato não encontrado' });
      }

      res.json(contract);
    } catch (error: any) {
      logger.error('Erro ao buscar contrato', { error: error.message });
      res.status(500).json({ error: 'Erro ao buscar contrato' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { adminNotes, status } = req.body;

      const updateData: any = {
        updatedBy: req.user?.id,
      };

      if (adminNotes !== undefined) {
        updateData.adminNotes = adminNotes;
      }

      if (status) {
        updateData.status = status;
      }

      const contract = await prisma.contract.update({
        where: { id },
        data: updateData,
      });

      logger.info('Contrato atualizado', {
        contractId: id,
        userId: req.user?.id,
      });

      res.json(contract);
    } catch (error: any) {
      logger.error('Erro ao atualizar contrato', { error: error.message });
      res.status(500).json({ error: 'Erro ao atualizar contrato' });
    }
  }
}

export default new AdminContractController();
