import { Request, Response } from 'express';
import { spreadsheetUploadService } from '../services/spreadsheetUpload.service';
import { cnpjEnrichmentService } from '../services/cnpjEnrichment.service';
import { prisma } from '../config';
import { logger } from '../utils/logger';

export class UploadController {
  /**
   * Upload e processamento de planilha
   * POST /api/upload/spreadsheet
   */
  async uploadSpreadsheet(req: Request, res: Response): Promise<void> {
    try {
      const file = req.file;
      const userId = (req as any).user?.id;

      if (!file) {
        res.status(400).json({ error: 'Nenhum arquivo enviado' });
        return;
      }

      logger.info(`Upload de planilha recebido - usuário ${userId}, arquivo: ${file.originalname}`);

      // Parse planilha
      const parsed = await spreadsheetUploadService.parseSpreadsheet(
        file.buffer,
        file.mimetype
      );

      if (parsed.valid === 0) {
        res.status(400).json({
          error: 'Nenhum CNPJ válido encontrado na planilha',
          details: parsed.errors,
        });
        return;
      }

      if (parsed.cnpjs.length > 1000) {
        res.status(400).json({
          error: 'Máximo de 1000 CNPJs por planilha',
          found: parsed.cnpjs.length,
        });
        return;
      }

      // Verificar limite mensal do usuário
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (!user || !user.role) {
        res.status(403).json({ error: 'Usuário sem permissão' });
        return;
      }

      const permissions = JSON.parse(user.role.permissions);
      const monthlyLimit = permissions.cnpjQuery?.monthlyLimit;

      if (monthlyLimit !== null) {
        const firstDayOfMonth = new Date();
        firstDayOfMonth.setDate(1);
        firstDayOfMonth.setHours(0, 0, 0, 0);

        const currentMonthQueries = await prisma.cNPJQuery.count({
          where: {
            userId,
            createdAt: { gte: firstDayOfMonth },
          },
        });

        const remaining = monthlyLimit - currentMonthQueries;

        if (remaining < parsed.cnpjs.length) {
          res.status(403).json({
            error: 'Limite mensal de consultas excedido',
            limit: monthlyLimit,
            used: currentMonthQueries,
            remaining,
            requested: parsed.cnpjs.length,
          });
          return;
        }
      }

      // Criar registro de query com status "processing"
      const query = await prisma.cNPJQuery.create({
        data: {
          userId,
          cnpjs: JSON.stringify(parsed.cnpjs),
          results: JSON.stringify([]),
          processingStatus: 'processing',
        },
      });

      // Processar em background (simples - sem queue por enquanto)
      // Em produção, usar BullMQ para processar em worker separado
      this.processInBackground(query.id, parsed.cnpjs).catch(error => {
        logger.error(`Erro no processamento em background da query ${query.id}:`, error);
      });

      res.status(202).json({
        success: true,
        message: 'Planilha recebida e em processamento',
        queryId: query.id,
        summary: {
          total: parsed.total,
          valid: parsed.valid,
          invalid: parsed.invalid,
          errors: parsed.errors.slice(0, 10), // Primeiros 10 erros
        },
      });
    } catch (error: any) {
      logger.error('Erro no upload de planilha:', error);
      res.status(500).json({ error: 'Erro ao processar planilha' });
    }
  }

  /**
   * Verificar status de processamento
   * GET /api/upload/status/:queryId
   */
  async getProcessingStatus(req: Request, res: Response): Promise<void> {
    try {
      const { queryId } = req.params;
      const userId = (req as any).user?.id;

      const query = await prisma.cNPJQuery.findFirst({
        where: { id: queryId, userId },
      });

      if (!query) {
        res.status(404).json({ error: 'Consulta não encontrada' });
        return;
      }

      const results = query.results ? JSON.parse(query.results) : [];

      res.status(200).json({
        queryId: query.id,
        status: query.processingStatus,
        createdAt: query.createdAt,
        updatedAt: query.updatedAt,
        totalCNPJs: JSON.parse(query.cnpjs).length,
        processedCNPJs: results.length,
        errorMessage: query.errorMessage,
      });
    } catch (error: any) {
      logger.error('Erro ao verificar status:', error);
      res.status(500).json({ error: 'Erro ao verificar status' });
    }
  }

  /**
   * Processar CNPJs em background
   * (Em produção, mover para worker separado com BullMQ)
   */
  private async processInBackground(queryId: string, cnpjs: string[]): Promise<void> {
    try {
      logger.info(`Iniciando processamento em background da query ${queryId}`);

      const results = await cnpjEnrichmentService.batchEnrich(cnpjs);

      await prisma.cNPJQuery.update({
        where: { id: queryId },
        data: {
          results: JSON.stringify(results),
          processingStatus: 'completed',
          updatedAt: new Date(),
        },
      });

      logger.info(`Processamento concluído da query ${queryId} - ${results.length} CNPJs processados`);
    } catch (error: any) {
      logger.error(`Erro no processamento da query ${queryId}:`, error);

      await prisma.cNPJQuery.update({
        where: { id: queryId },
        data: {
          processingStatus: 'failed',
          errorMessage: error.message,
          updatedAt: new Date(),
        },
      });
    }
  }
}

export const uploadController = new UploadController();
