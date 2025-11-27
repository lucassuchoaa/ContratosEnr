import { Request, Response } from 'express';
import { cnpjEnrichmentService } from '../services/cnpjEnrichment.service';
import { excelExportService } from '../services/excelExport.service';
import { prisma } from '../config';
import logger from '../utils/logger';

export class CNPJQueryController {
  /**
   * Consulta um ou mais CNPJs
   * POST /api/cnpj-query/search
   */
  async search(req: Request, res: Response): Promise<void> {
    try {
      logger.info('=== INICIO search ===');
      const { cnpjs } = req.body; // Array de CNPJs
      logger.info('CNPJs recebidos:', cnpjs);

      const userId = (req as any).user?.id || 'temp-user'; // TEMP: Allow without auth
      logger.info('userId:', userId);

      if (!Array.isArray(cnpjs) || cnpjs.length === 0) {
        res.status(400).json({ error: 'CNPJs inválidos ou vazios' });
        return;
      }

      if (cnpjs.length > 1000) {
        res.status(400).json({ error: 'Máximo de 1000 CNPJs por consulta' });
        return;
      }

      // Verificar permissões e limites mensais do usuário - TEMPORARILY DISABLED
      // const canQuery = await this.checkQueryLimit(userId);
      // if (!canQuery) {
      //   res.status(403).json({ error: 'Limite mensal de consultas atingido' });
      //   return;
      // }

      logger.info(`Iniciando consulta de ${cnpjs.length} CNPJs para usuário ${userId}`);

      // Processar em lote
      logger.info('Chamando batchEnrich...');
      const results = await cnpjEnrichmentService.batchEnrich(cnpjs);
      logger.info('batchEnrich retornou:', results.length, 'resultados');

      // Salvar no histórico (apenas se não for temp-user)
      if (userId !== 'temp-user') {
        logger.info('Salvando no histórico...');
        await prisma.cNPJQuery.create({
          data: {
            userId,
            cnpjs: JSON.stringify(cnpjs),
            results: JSON.stringify(results),
            processingStatus: 'completed',
          },
        });
      }

      logger.info('Enviando resposta...');
      res.status(200).json({
        success: true,
        total: results.length,
        data: results,
      });
      logger.info('=== FIM search ===');
    } catch (error: any) {
      logger.error('ERRO CAPTURADO na consulta CNPJ:', error);
      logger.error('Error stack:', error?.stack);
      res.status(500).json({
        error: 'Erro ao processar consulta',
        message: error?.message || 'Erro desconhecido'
      });
    }
  }

  /**
   * Exporta resultado para Excel
   * POST /api/cnpj-query/export/excel
   */
  async exportExcel(req: Request, res: Response): Promise<void> {
    try {
      const { data, includeRawData } = req.body;

      if (!Array.isArray(data) || data.length === 0) {
        res.status(400).json({ error: 'Dados inválidos para export' });
        return;
      }

      const buffer = await excelExportService.generateCNPJReport(data, {
        includeRawData,
      });

      const fileName = `consulta_cnpj_${new Date().toISOString().split('T')[0]}.xlsx`;

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Length', buffer.length);

      res.send(buffer);
    } catch (error: any) {
      logger.error('Erro ao exportar Excel:', error);
      res.status(500).json({ error: 'Erro ao gerar arquivo Excel' });
    }
  }

  /**
   * Download template de planilha
   * GET /api/cnpj-query/template
   */
  async downloadTemplate(req: Request, res: Response): Promise<void> {
    try {
      const buffer = await excelExportService.generateTemplate();

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="template_cnpj.xlsx"');
      res.setHeader('Content-Length', buffer.length);

      res.send(buffer);
    } catch (error: any) {
      logger.error('Erro ao gerar template:', error);
      res.status(500).json({ error: 'Erro ao gerar template' });
    }
  }

  /**
   * Histórico de consultas do usuário
   * GET /api/cnpj-query/history
   */
  async getHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id || 'temp-user'; // TEMP: Allow without auth
      const { page = 1, limit = 10 } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      const [queries, total] = await Promise.all([
        prisma.cNPJQuery.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          skip,
          take: Number(limit),
          select: {
            id: true,
            createdAt: true,
            processingStatus: true,
            exportedToExcel: true,
            exportedToHubspot: true,
            cnpjs: true,
          },
        }),
        prisma.cNPJQuery.count({ where: { userId } }),
      ]);

      // Parse CNPJs para contagem
      const parsedQueries = queries.map(q => ({
        ...q,
        cnpjCount: JSON.parse(q.cnpjs).length,
        cnpjs: undefined, // Não enviar array completo
      }));

      res.status(200).json({
        data: parsedQueries,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error: any) {
      logger.error('Erro ao buscar histórico:', error);
      res.status(500).json({ error: 'Erro ao buscar histórico' });
    }
  }

  /**
   * Detalhes de uma consulta específica
   * GET /api/cnpj-query/:id
   */
  async getQueryDetails(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id || 'temp-user'; // TEMP: Allow without auth

      const query = await prisma.cNPJQuery.findFirst({
        where: { id, userId },
      });

      if (!query) {
        res.status(404).json({ error: 'Consulta não encontrada' });
        return;
      }

      const results = JSON.parse(query.results);

      res.status(200).json({
        id: query.id,
        createdAt: query.createdAt,
        processingStatus: query.processingStatus,
        exportedToExcel: query.exportedToExcel,
        exportedToHubspot: query.exportedToHubspot,
        data: results,
      });
    } catch (error: any) {
      logger.error('Erro ao buscar detalhes da consulta:', error);
      res.status(500).json({ error: 'Erro ao buscar detalhes' });
    }
  }

  /**
   * Verifica limite mensal de consultas do usuário
   */
  private async checkQueryLimit(userId: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (!user || !user.role) return false;

      const permissions = JSON.parse(user.role.permissions);
      const monthlyLimit = permissions.cnpjQuery?.monthlyLimit;

      // Se não tem limite (null), permitir
      if (monthlyLimit === null) return true;

      // Contar consultas do mês atual
      const firstDayOfMonth = new Date();
      firstDayOfMonth.setDate(1);
      firstDayOfMonth.setHours(0, 0, 0, 0);

      const currentMonthQueries = await prisma.cNPJQuery.count({
        where: {
          userId,
          createdAt: {
            gte: firstDayOfMonth,
          },
        },
      });

      return currentMonthQueries < monthlyLimit;
    } catch (error) {
      logger.error('Erro ao verificar limite de consultas:', error);
      return false;
    }
  }

  /**
   * Retorna estatísticas de uso do usuário
   * GET /api/cnpj-query/stats
   */
  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id || 'temp-user'; // TEMP: Allow without auth

      // TEMP: Return dummy stats when no auth
      if (userId === 'temp-user') {
        res.status(200).json({
          monthlyLimit: null, // Unlimited for temp
          currentMonthUsage: 0,
          remaining: null,
          totalQueries: 0,
          role: 'Guest',
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (!user || !user.role) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
      }

      const permissions = JSON.parse(user.role.permissions);
      const monthlyLimit = permissions.cnpjQuery?.monthlyLimit;

      // Contar consultas do mês atual
      const firstDayOfMonth = new Date();
      firstDayOfMonth.setDate(1);
      firstDayOfMonth.setHours(0, 0, 0, 0);

      const currentMonthQueries = await prisma.cNPJQuery.count({
        where: {
          userId,
          createdAt: {
            gte: firstDayOfMonth,
          },
        },
      });

      const totalQueries = await prisma.cNPJQuery.count({ where: { userId } });

      res.status(200).json({
        monthlyLimit: monthlyLimit,
        currentMonthUsage: currentMonthQueries,
        remaining: monthlyLimit ? monthlyLimit - currentMonthQueries : null,
        totalQueries,
        role: user.role.name,
      });
    } catch (error: any) {
      logger.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({ error: 'Erro ao buscar estatísticas' });
    }
  }
}

export const cnpjQueryController = new CNPJQueryController();
