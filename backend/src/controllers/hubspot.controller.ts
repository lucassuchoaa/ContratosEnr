import { Request, Response } from 'express';
import { hubspotEnhancedService } from '../services/hubspotEnhanced.service';
import { prisma } from '../config';
import { logger } from '../utils/logger';

export class HubSpotController {
  /**
   * Listar pipelines disponíveis
   * GET /api/hubspot/pipelines
   */
  async getPipelines(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id || '1';

      logger.info('Iniciando busca de pipelines no HubSpot...');
      const pipelines = await hubspotEnhancedService.getPipelines(userId);
      logger.info(`Pipelines encontrados: ${pipelines.length}`);

      res.status(200).json({
        success: true,
        data: pipelines,
      });
    } catch (error: any) {
      logger.error('Erro ao buscar pipelines:', error);
      res.status(500).json({ error: 'Erro ao buscar pipelines do HubSpot' });
    }
  }

  /**
   * Exportar dados para HubSpot
   * POST /api/hubspot/export
   */
  async exportToHubSpot(req: Request, res: Response): Promise<void> {
    try {
      const { data, pipelineId, createDeal, dealName, dealStage } = req.body;
      const userId = (req as any).user?.id;

      if (!Array.isArray(data) || data.length === 0) {
        res.status(400).json({ error: 'Dados inválidos para export' });
        return;
      }

      if (data.length > 100) {
        res.status(400).json({ error: 'Máximo de 100 empresas por export' });
        return;
      }

      logger.info(`Exportando ${data.length} empresas para HubSpot - usuário ${userId}`);

      // Exportar para HubSpot
      const results = await hubspotEnhancedService.exportToHubSpot(data, {
        pipelineId,
        createDeal,
        dealName,
        dealStage,
      }, userId);

      // Contar sucessos e falhas
      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      // Atualizar query no banco se fornecido queryId
      const { queryId } = req.body;
      if (queryId) {
        await prisma.cNPJQuery.update({
          where: { id: queryId },
          data: {
            exportedToHubspot: true,
            hubspotExportData: JSON.stringify({
              exportedAt: new Date(),
              pipelineId,
              createDeal,
              successful,
              failed,
              results,
            }),
          },
        });
      }

      logger.info(
        `Export HubSpot concluído - ${successful} sucessos, ${failed} falhas`
      );

      res.status(200).json({
        success: true,
        summary: {
          total: data.length,
          successful,
          failed,
        },
        results,
      });
    } catch (error: any) {
      logger.error('Erro ao exportar para HubSpot:', error);
      res.status(500).json({ error: 'Erro ao exportar para HubSpot' });
    }
  }

  /**
   * Salvar configuração de API key do HubSpot
   * POST /api/hubspot/config
   */
  async saveConfig(req: Request, res: Response): Promise<void> {
    try {
      const { apiKey } = req.body;
      const userId = (req as any).user?.id || '1'; // Usa ID '1' como string para desenvolvimento

      if (!apiKey) {
        res.status(400).json({ error: 'API key é obrigatória' });
        return;
      }

      // Salvar configuração ANTES de validar
      // Isso permite que a API key seja salva e usada nas próximas chamadas
      await hubspotEnhancedService.saveApiKey(userId, apiKey);

      // Validar API key fazendo uma chamada de teste
      try {
        await hubspotEnhancedService.getPipelines(userId);
      } catch (error) {
        logger.warn('API key salva mas parece inválida:', error);
        res.status(200).json({
          success: true,
          message: 'Configuração salva (aviso: não foi possível validar a API key)',
          warning: 'Não foi possível validar a API key. Verifique se está correta.',
        });
        return;
      }

      logger.info(`Configuração HubSpot salva para usuário ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Configuração salva com sucesso',
      });
    } catch (error: any) {
      logger.error('Erro ao salvar configuração HubSpot:', error);
      res.status(500).json({ error: 'Erro ao salvar configuração' });
    }
  }

  /**
   * Verificar se usuário tem configuração HubSpot
   * GET /api/hubspot/config
   */
  async getConfig(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id || '1'; // Usa ID '1' como string para desenvolvimento

      const config = await prisma.hubSpotConfig.findFirst({
        where: { userId, isActive: true },
        select: {
          id: true,
          isActive: true,
          lastSyncAt: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      res.status(200).json({
        hasConfig: !!config,
        config: config || null,
      });
    } catch (error: any) {
      logger.error('Erro ao verificar configuração HubSpot:', error);
      res.status(500).json({ error: 'Erro ao verificar configuração' });
    }
  }

  /**
   * Testar conexão com HubSpot
   * POST /api/hubspot/test
   */
  async testConnection(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id || '1';

      // Tentar buscar pipelines como teste
      const pipelines = await hubspotEnhancedService.getPipelines(userId);

      res.status(200).json({
        success: true,
        message: 'Conexão com HubSpot bem-sucedida',
        pipelinesCount: pipelines.length,
      });
    } catch (error: any) {
      logger.error('Erro ao testar conexão HubSpot:', error);
      res.status(400).json({
        success: false,
        error: 'Falha na conexão com HubSpot',
        details: error.message,
      });
    }
  }

  /**
   * Validar empresa no HubSpot
   * POST /api/hubspot/validate
   */
  async validateCompany(req: Request, res: Response): Promise<void> {
    try {
      const { cnpj } = req.body;

      if (!cnpj) {
        res.status(400).json({ error: 'CNPJ é obrigatório' });
        return;
      }

      const userId = (req as any).user?.id || '1';
      const validation = await hubspotEnhancedService.validateCompany(cnpj, userId);

      res.status(200).json({
        success: true,
        ...validation,
      });
    } catch (error: any) {
      logger.error('Erro ao validar empresa:', error);
      res.status(500).json({ error: 'Erro ao validar empresa no HubSpot' });
    }
  }

  /**
   * Exportação interativa para HubSpot com validação
   * POST /api/hubspot/interactive-export
   */
  async interactiveExport(req: Request, res: Response): Promise<void> {
    try {
      const { data, action, pipelineId, dealStage, dealName } = req.body;
      const userId = (req as any).user?.id || '1';

      if (!data || !Array.isArray(data) || data.length === 0) {
        res.status(400).json({ error: 'Dados inválidos para export' });
        return;
      }

      if (!action) {
        res.status(400).json({ error: 'Ação é obrigatória' });
        return;
      }

      logger.info(`Executando ação ${action} para ${data.length} empresas - usuário ${userId}`);

      const results = [];

      for (const item of data) {
        try {
          let companyId: string;

          // Validar se empresa existe
          logger.info(`Validando empresa ${item.cnpj} no HubSpot...`);
          const validation = await hubspotEnhancedService.validateCompany(item.cnpj, userId);
          logger.info(`Validação concluída para ${item.cnpj}:`, validation);

          switch (action) {
            case 'create':
              // Criar nova empresa
              const createData = await hubspotEnhancedService.exportToHubSpot([item], {
                createDeal: false,
              }, userId);
              results.push(createData[0]);
              break;

            case 'update':
              // Atualizar empresa existente
              if (!validation.exists || !validation.companyId) {
                results.push({
                  success: false,
                  error: 'Empresa não encontrada no HubSpot',
                });
                continue;
              }
              await hubspotEnhancedService.updateCompany(validation.companyId, item, userId);
              results.push({
                success: true,
                companyId: validation.companyId,
                action: 'updated',
              });
              break;

            case 'create_deal':
              // Criar negócio para empresa existente
              if (!validation.exists || !validation.companyId) {
                results.push({
                  success: false,
                  error: 'Empresa não encontrada no HubSpot',
                });
                continue;
              }

              if (!pipelineId) {
                results.push({
                  success: false,
                  error: 'Pipeline é obrigatório para criar negócio',
                });
                continue;
              }

              const dealId = await hubspotEnhancedService['createDeal'](
                validation.companyId,
                item,
                { pipelineId, dealStage, dealName },
                userId
              );

              results.push({
                success: true,
                companyId: validation.companyId,
                dealId,
                action: 'deal_created',
              });
              break;

            case 'create_and_deal':
              // Criar empresa E negócio
              if (!pipelineId) {
                results.push({
                  success: false,
                  error: 'Pipeline é obrigatório para criar negócio',
                });
                continue;
              }

              const exportData = await hubspotEnhancedService.exportToHubSpot([item], {
                createDeal: true,
                pipelineId,
                dealStage,
                dealName,
              }, userId);
              results.push(exportData[0]);
              break;

            case 'update_and_deal':
              // Atualizar empresa E criar negócio
              if (!validation.exists || !validation.companyId) {
                results.push({
                  success: false,
                  error: 'Empresa não encontrada no HubSpot',
                });
                continue;
              }

              if (!pipelineId) {
                results.push({
                  success: false,
                  error: 'Pipeline é obrigatório para criar negócio',
                });
                continue;
              }

              await hubspotEnhancedService.updateCompany(validation.companyId, item, userId);

              const dealIdUpdate = await hubspotEnhancedService['createDeal'](
                validation.companyId,
                item,
                { pipelineId, dealStage, dealName },
                userId
              );

              results.push({
                success: true,
                companyId: validation.companyId,
                dealId: dealIdUpdate,
                action: 'updated_and_deal_created',
              });
              break;

            default:
              results.push({
                success: false,
                error: 'Ação inválida',
              });
          }

          // Delay para respeitar rate limits
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error: any) {
          logger.error(`Erro ao processar CNPJ ${item.cnpj}:`, error);
          results.push({
            success: false,
            error: error.message,
          });
        }
      }

      // Contar sucessos e falhas
      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      logger.info(`Export interativo concluído - ${successful} sucessos, ${failed} falhas`);

      res.status(200).json({
        success: true,
        summary: {
          total: data.length,
          successful,
          failed,
        },
        results,
      });
    } catch (error: any) {
      logger.error('Erro no export interativo:', error);
      res.status(500).json({ error: 'Erro no export interativo para HubSpot' });
    }
  }
}

export const hubspotController = new HubSpotController();
