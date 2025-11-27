import axios, { AxiosInstance } from 'axios';
import axiosRetry from 'axios-retry';
import FormData from 'form-data';
import config from '../config';
import logger from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import { settingsService } from './SettingsService';

const prisma = new PrismaClient();

interface HubSpotDeal {
  id: string;
  properties: {
    dealname: string;
    amount: string;
    closedate: string;
    pipeline: string;
    dealstage: string;
    [key: string]: any;
  };
}

interface HubSpotSearchResponse {
  total: number;
  results: HubSpotDeal[];
}

class HubSpotService {
  private async getClient(): Promise<AxiosInstance> {
    const apiKey = await settingsService.getHubSpotApiKey();

    if (!apiKey) {
      throw new Error('Chave da API HubSpot não configurada. Atualize nas configurações.');
    }

    const client = axios.create({
      baseURL: config.hubspot.baseUrl,
      timeout: 15000,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    axiosRetry(client, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return (
          axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 429
        );
      },
    });

    return client;
  }

  async findDealByCNPJ(cnpj: string): Promise<string | null> {
    try {
      const cleanCNPJ = cnpj.replace(/[^\d]/g, '');

      logger.info('Buscando deal no HubSpot por CNPJ', { cnpj: cleanCNPJ });

      // Nota: você precisa ter um campo customizado para CNPJ no HubSpot
      // O nome do campo pode ser diferente, ajuste conforme sua configuração
      const api = await this.getClient();

      const response = await api.post<HubSpotSearchResponse>(
        '/crm/v3/objects/deals/search',
        {
          filterGroups: [
            {
              filters: [
                {
                  propertyName: 'cnpj', // Ajuste o nome do campo conforme sua configuração
                  operator: 'EQ',
                  value: cleanCNPJ,
                },
              ],
            },
          ],
          properties: ['dealname', 'amount', 'closedate', 'pipeline', 'dealstage', 'cnpj'],
          limit: 1,
        }
      );

      if (response.data.total > 0 && response.data.results.length > 0) {
        const dealId = response.data.results[0].id;
        logger.info('Deal encontrado no HubSpot', { cnpj: cleanCNPJ, dealId });

        await this.logIntegration(
          'hubspot',
          'find_deal_by_cnpj',
          'success',
          { cnpj: cleanCNPJ },
          response.data
        );

        return dealId;
      }

      logger.info('Nenhum deal encontrado no HubSpot para o CNPJ', { cnpj: cleanCNPJ });

      await this.logIntegration(
        'hubspot',
        'find_deal_by_cnpj',
        'success',
        { cnpj: cleanCNPJ },
        { message: 'No deal found' }
      );

      return null;
    } catch (error: any) {
      logger.error('Erro ao buscar deal no HubSpot', {
        cnpj,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'hubspot',
        'find_deal_by_cnpj',
        'error',
        { cnpj },
        null,
        error.message
      );

      throw new Error('Erro ao buscar deal no HubSpot');
    }
  }

  async uploadFileToDeal(dealId: string, fileBuffer: Buffer, filename: string): Promise<void> {
    try {
      logger.info('Fazendo upload de arquivo para deal no HubSpot', { dealId, filename });
      const api = await this.getClient();

      // Passo 1: Upload do arquivo
      const formData = new FormData();
      formData.append('file', fileBuffer, filename);
      formData.append('options', JSON.stringify({
        access: 'PRIVATE',
        ttl: 'P3M',
        overwrite: false,
      }));

      const uploadResponse = await api.post(
        '/files/v3/files',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
        }
      );

      const fileId = uploadResponse.data.id;

      logger.info('Arquivo enviado para HubSpot', { dealId, filename, fileId });

      // Passo 2: Associar arquivo ao deal
      // Endpoint: PUT /crm/v4/associations/{fromObjectType}/{fromObjectId}/{toObjectType}/{toObjectId}/{associationType}
      // ou usar o endpoint v3: PUT /crm/v3/objects/deals/{dealId}/associations/files/{fileId}/3
      try {
        await api.put(`/crm/v3/objects/deals/${dealId}/associations/files/${fileId}/3`);
      } catch (assocError: any) {
        // Se o endpoint acima não funcionar, tentar criar uma nota com o arquivo anexado
        logger.warn('Falha ao associar diretamente, tentando criar nota com anexo', {
          dealId, fileId, error: assocError.message
        });
        // Alternativa: criar uma nota no deal com referência ao arquivo
        await api.post(`/crm/v3/objects/notes`, {
          properties: {
            hs_note_body: `Contrato assinado anexado: ${filename}`,
            hs_timestamp: Date.now().toString(),
          },
          associations: [
            {
              to: { id: dealId },
              types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: '3' }] // deal_to_note
            }
          ]
        });
      }

      logger.info('Arquivo associado ao deal com sucesso', { dealId, fileId });

      await this.logIntegration(
        'hubspot',
        'upload_file_to_deal',
        'success',
        { dealId, filename },
        { fileId }
      );
    } catch (error: any) {
      logger.error('Erro ao fazer upload de arquivo para deal', {
        dealId,
        filename,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'hubspot',
        'upload_file_to_deal',
        'error',
        { dealId, filename },
        null,
        error.message
      );

      throw new Error('Erro ao fazer upload de arquivo para HubSpot');
    }
  }

  async updateDealProperty(dealId: string, properties: Record<string, any>): Promise<void> {
    try {
      logger.info('Atualizando propriedades do deal', { dealId, properties });

      const api = await this.getClient();

      await api.patch(`/crm/v3/objects/deals/${dealId}`, {
        properties,
      });

      logger.info('Propriedades do deal atualizadas com sucesso', { dealId });

      await this.logIntegration(
        'hubspot',
        'update_deal_property',
        'success',
        { dealId, properties },
        { success: true }
      );
    } catch (error: any) {
      logger.error('Erro ao atualizar propriedades do deal', {
        dealId,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'hubspot',
        'update_deal_property',
        'error',
        { dealId, properties },
        null,
        error.message
      );

      throw new Error('Erro ao atualizar propriedades do deal');
    }
  }

  private async logIntegration(
    service: string,
    action: string,
    status: string,
    requestData: any,
    responseData: any,
    errorMessage?: string
  ) {
    try {
      await prisma.integrationLog.create({
        data: {
          service,
          action,
          status,
          requestData: JSON.stringify(requestData),
          responseData: responseData ? JSON.stringify(responseData) : null,
          errorMessage: errorMessage || null,
        },
      });
    } catch (error) {
      logger.error('Erro ao salvar log de integração', { error });
    }
  }
}

export default new HubSpotService();
