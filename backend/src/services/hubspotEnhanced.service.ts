import axios from 'axios';
import { config, prisma } from '../config';
import { EnrichedCNPJData } from './cnpjEnrichment.service';
import { logger } from '../utils/logger';
import crypto from 'crypto-js';

interface HubSpotPipeline {
  id: string;
  label: string;
  displayOrder: number;
  active: boolean;
  stages: Array<{
    id: string;
    label: string;
    displayOrder: number;
    metadata: any;
  }>;
}

interface ExportOptions {
  pipelineId?: string;
  createDeal?: boolean;
  dealName?: string;
  dealStage?: string;
}

interface ExportResult {
  success: boolean;
  companyId?: string;
  dealId?: string;
  error?: string;
}

class HubSpotEnhancedService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = config.hubspot.baseUrl;
  }

  /**
   * Busca API key do usuário ou usa a do .env como fallback
   */
  private async getApiKey(userId?: string): Promise<string> {
    // Se userId fornecido, buscar API key do usuário
    if (userId) {
      const userApiKey = await this.getUserApiKey(userId);
      if (userApiKey) {
        return userApiKey;
      }
    }

    // Fallback para API key do .env
    if (!config.hubspot.apiKey) {
      throw new Error('API key do HubSpot não configurada');
    }

    return config.hubspot.apiKey;
  }

  /**
   * Busca todos os pipelines disponíveis
   */
  async getPipelines(userId?: string): Promise<HubSpotPipeline[]> {
    try {
      const apiKey = await this.getApiKey(userId);

      const response = await axios.get(`${this.baseUrl}/crm/v3/pipelines/deals`, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      return response.data.results.map((pipeline: any) => ({
        id: pipeline.id,
        label: pipeline.label,
        displayOrder: pipeline.displayOrder,
        active: !pipeline.archived,
        stages: pipeline.stages.map((stage: any) => ({
          id: stage.id,
          label: stage.label,
          displayOrder: stage.displayOrder,
          metadata: stage.metadata,
        })),
      }));
    } catch (error: any) {
      logger.error('Erro ao buscar pipelines do HubSpot:', error.response?.data || error);
      throw new Error('Falha ao buscar pipelines do HubSpot');
    }
  }

  /**
   * Valida se empresa existe no HubSpot por CNPJ
   */
  async validateCompany(cnpj: string, userId?: string): Promise<{ exists: boolean; companyId?: string; companyData?: any }> {
    try {
      const apiKey = await this.getApiKey(userId);

      const searchResponse = await axios.post(
        `${this.baseUrl}/crm/v3/objects/companies/search`,
        {
          filterGroups: [
            {
              filters: [
                {
                  propertyName: 'cnpj',
                  operator: 'EQ',
                  value: cnpj.replace(/\D/g, ''),
                },
              ],
            },
          ],
          properties: ['name', 'cnpj', 'domain', 'phone', 'city', 'state', 'createdate', 'hs_lastmodifieddate'],
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (searchResponse.data.results && searchResponse.data.results.length > 0) {
        const company = searchResponse.data.results[0];
        return {
          exists: true,
          companyId: company.id,
          companyData: company.properties,
        };
      }

      return { exists: false };
    } catch (error: any) {
      logger.error('Erro ao validar empresa no HubSpot:', error.response?.data || error);
      throw new Error('Falha ao validar empresa no HubSpot');
    }
  }

  /**
   * Atualiza empresa existente no HubSpot
   */
  async updateCompany(companyId: string, data: EnrichedCNPJData, userId?: string): Promise<void> {
    try {
      const apiKey = await this.getApiKey(userId);

      await axios.patch(
        `${this.baseUrl}/crm/v3/objects/companies/${companyId}`,
        {
          properties: {
            name: data.razaoSocial,
            cnpj: data.cnpj.replace(/\D/g, ''),
            domain: this.extractDomain(data.email),
            phone: data.telefones[0] || data.telefone,
            city: data.endereco.cidade,
            state: data.endereco.uf,
            zip: data.endereco.cep.replace(/\D/g, ''),
            address: `${data.endereco.logradouro}, ${data.endereco.numero}`,
            address2: data.endereco.complemento,
            numberofemployees: this.parseEmployeeCount(data.numeroFuncionarios),
            annualrevenue: this.parseRevenue(data.faturamentoEstimado),
            industry: data.atividadePrincipal?.descricao,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.info(`Empresa atualizada no HubSpot: ${companyId}`);
    } catch (error: any) {
      logger.error('Erro ao atualizar empresa no HubSpot:', error.response?.data || error);
      throw new Error('Falha ao atualizar empresa no HubSpot');
    }
  }

  /**
   * Busca ou cria empresa no HubSpot
   */
  private async findOrCreateCompany(data: EnrichedCNPJData, userId?: string): Promise<string> {
    try {
      const apiKey = await this.getApiKey(userId);

      // Primeiro tentar buscar empresa existente por CNPJ
      const searchResponse = await axios.post(
        `${this.baseUrl}/crm/v3/objects/companies/search`,
        {
          filterGroups: [
            {
              filters: [
                {
                  propertyName: 'cnpj',
                  operator: 'EQ',
                  value: data.cnpj.replace(/\D/g, ''),
                },
              ],
            },
          ],
          properties: ['name', 'cnpj'],
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Se encontrou, retornar ID existente
      if (searchResponse.data.results && searchResponse.data.results.length > 0) {
        logger.info(`Empresa encontrada no HubSpot: ${searchResponse.data.results[0].id}`);
        return searchResponse.data.results[0].id;
      }

      // Se não encontrou, criar nova empresa
      const createResponse = await axios.post(
        `${this.baseUrl}/crm/v3/objects/companies`,
        {
          properties: {
            name: data.razaoSocial,
            cnpj: data.cnpj.replace(/\D/g, ''),
            domain: this.extractDomain(data.email),
            phone: data.telefones[0] || data.telefone,
            city: data.endereco.cidade,
            state: data.endereco.uf,
            zip: data.endereco.cep.replace(/\D/g, ''),
            address: `${data.endereco.logradouro}, ${data.endereco.numero}`,
            address2: data.endereco.complemento,
            numberofemployees: this.parseEmployeeCount(data.numeroFuncionarios),
            annualrevenue: this.parseRevenue(data.faturamentoEstimado),
            industry: data.atividadePrincipal?.descricao,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.info(`Empresa criada no HubSpot: ${createResponse.data.id}`);
      return createResponse.data.id;
    } catch (error: any) {
      logger.error('Erro ao criar/buscar empresa no HubSpot:', error.response?.data || error);
      throw new Error('Falha ao processar empresa no HubSpot');
    }
  }

  /**
   * Cria deal (negócio) no HubSpot
   */
  private async createDeal(
    companyId: string,
    data: EnrichedCNPJData,
    options: ExportOptions,
    userId?: string
  ): Promise<string> {
    try {
      const apiKey = await this.getApiKey(userId);
      const dealName = options.dealName || `${data.razaoSocial} - Novo Negócio`;

      const dealData: any = {
        properties: {
          dealname: dealName,
          pipeline: options.pipelineId,
          dealstage: options.dealStage,
          amount: this.parseRevenue(data.faturamentoEstimado),
        },
        associations: [
          {
            to: { id: companyId },
            types: [
              {
                associationCategory: 'HUBSPOT_DEFINED',
                associationTypeId: 280, // Company to Deal association
              },
            ],
          },
        ],
      };

      const response = await axios.post(`${this.baseUrl}/crm/v3/objects/deals`, dealData, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      logger.info(`Deal criado no HubSpot: ${response.data.id}`);
      return response.data.id;
    } catch (error: any) {
      logger.error('Erro ao criar deal no HubSpot:', error.response?.data || error);
      throw new Error('Falha ao criar deal no HubSpot');
    }
  }

  /**
   * Cria contatos (representantes) e associa à empresa
   */
  private async createContacts(
    companyId: string,
    data: EnrichedCNPJData,
    userId?: string
  ): Promise<string[]> {
    const apiKey = await this.getApiKey(userId);
    const contactIds: string[] = [];

    for (const rep of data.representantes.slice(0, 2)) {
      // Limitar a 2 principais
      try {
        const contactData: any = {
          properties: {
            firstname: rep.nome.split(' ')[0],
            lastname: rep.nome.split(' ').slice(1).join(' ') || rep.nome.split(' ')[0],
            jobtitle: rep.cargo,
            company: data.razaoSocial,
          },
          associations: [
            {
              to: { id: companyId },
              types: [
                {
                  associationCategory: 'HUBSPOT_DEFINED',
                  associationTypeId: 279, // Contact to Company association
                },
              ],
            },
          ],
        };

        if (rep.linkedinUrl) {
          contactData.properties.linkedin = rep.linkedinUrl;
        }

        const response = await axios.post(
          `${this.baseUrl}/crm/v3/objects/contacts`,
          contactData,
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
          }
        );

        contactIds.push(response.data.id);
        logger.info(`Contato criado no HubSpot: ${response.data.id}`);
      } catch (error: any) {
        logger.warn(`Erro ao criar contato ${rep.nome}:`, error.response?.data || error);
        // Continuar mesmo se falhar um contato
      }
    }

    return contactIds;
  }

  /**
   * Exporta dados para HubSpot
   */
  async exportToHubSpot(
    data: EnrichedCNPJData[],
    options: ExportOptions = {},
    userId?: string
  ): Promise<ExportResult[]> {
    const results: ExportResult[] = [];

    for (const item of data) {
      try {
        // 1. Criar/buscar empresa
        const companyId = await this.findOrCreateCompany(item, userId);

        // 2. Criar contatos dos representantes
        await this.createContacts(companyId, item, userId);

        // 3. Criar deal se solicitado
        let dealId: string | undefined;
        if (options.createDeal && options.pipelineId) {
          dealId = await this.createDeal(companyId, item, options, userId);
        }

        results.push({
          success: true,
          companyId,
          dealId,
        });

        // Delay para respeitar rate limits
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error: any) {
        logger.error(`Erro ao exportar CNPJ ${item.cnpj}:`, error);
        results.push({
          success: false,
          error: error.message,
        });
      }
    }

    return results;
  }

  /**
   * Salva configuração de API key criptografada
   */
  async saveApiKey(userId: string, apiKey: string): Promise<void> {
    const encrypted = crypto.AES.encrypt(apiKey, config.security.encryptionKey).toString();

    const existingConfig = await prisma.hubSpotConfig.findFirst({
      where: { userId },
    });

    if (existingConfig) {
      await prisma.hubSpotConfig.update({
        where: { id: existingConfig.id },
        data: {
          apiKey: encrypted,
          isActive: true,
          updatedAt: new Date(),
        },
      });
      return;
    }

    await prisma.hubSpotConfig.create({
      data: {
        userId,
        apiKey: encrypted,
        isActive: true,
      },
    });
  }

  /**
   * Busca API key do usuário
   */
  async getUserApiKey(userId: string): Promise<string | null> {
    const userConfig = await prisma.hubSpotConfig.findFirst({
      where: { userId, isActive: true },
    });

    if (!userConfig) return null;

    const decrypted = crypto.AES.decrypt(userConfig.apiKey, config.security.encryptionKey).toString(
      crypto.enc.Utf8
    );

    return decrypted;
  }

  // Utility methods
  private extractDomain(email?: string): string | undefined {
    if (!email) return undefined;
    const match = email.match(/@([^@]+)$/);
    return match ? match[1] : undefined;
  }

  private parseEmployeeCount(count?: string): number | undefined {
    if (!count) return undefined;
    const match = count.match(/(\d+)[-+]?/);
    return match ? parseInt(match[1]) : undefined;
  }

  private parseRevenue(revenue?: string): number | undefined {
    if (!revenue) return undefined;

    // Extrair números da string
    const match = revenue.match(/R\$\s*([\d,.]+)/);
    if (!match) return undefined;

    const numStr = match[1].replace(/\./g, '').replace(',', '.');
    let value = parseFloat(numStr);

    // Se tem "milhões", multiplicar
    if (revenue.toLowerCase().includes('milhões') || revenue.toLowerCase().includes('milhoes')) {
      value *= 1000000;
    } else if (revenue.toLowerCase().includes('mil')) {
      value *= 1000;
    }

    return value;
  }
}

export const hubspotEnhancedService = new HubSpotEnhancedService();
