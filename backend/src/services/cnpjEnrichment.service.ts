import axios from 'axios';
import { config, prisma } from '../config';
import logger from '../utils/logger';
import { settingsService } from './SettingsService';

export interface CNPJBasicData {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  situacao: string;
  dataAbertura: string;
  capitalSocial?: string;
  naturezaJuridica?: string;
  porte?: string;
  atividadePrincipal?: {
    codigo: string;
    descricao: string;
  };
  telefone?: string;
  email?: string;
  endereco: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
  };
  qsa?: Array<{
    nome: string;
    qualificacao: string;
  }>;
}

export interface EnrichedCNPJData extends CNPJBasicData {
  representantes: Array<{
    nome: string;
    cargo: string;
    linkedinUrl?: string;
  }>;
  telefones: string[];
  faturamentoEstimado?: string;
  numeroFuncionarios?: string;
}

class CNPJEnrichmentService {
  /**
   * Busca dados básicos do CNPJ na ReceitaWS/BrasilAPI
   */
  async fetchBasicData(cnpj: string): Promise<CNPJBasicData | null> {
    try {
      const cleanCnpj = cnpj.replace(/\D/g, '');

      // Tentar BrasilAPI primeiro
      try {
        const { baseUrl } = await settingsService.getBrasilApiConfig();
        const response = await axios.get(
          `${baseUrl}/cnpj/v1/${cleanCnpj}`,
          { timeout: 10000 }
        );

        if (response.data) {
          return this.mapBrasilApiResponse(response.data);
        }
      } catch (brasilApiError) {
        logger.warn(`BrasilAPI falhou para CNPJ ${cnpj}, tentando ReceitaWS`);
      }

      // Fallback para ReceitaWS
      const receitaResponse = await axios.get(
        `https://www.receitaws.com.br/v1/cnpj/${cleanCnpj}`,
        { timeout: 10000 }
      );

      if (receitaResponse.data.status === 'ERROR') {
        throw new Error(receitaResponse.data.message);
      }

      return this.mapReceitaWSResponse(receitaResponse.data);
    } catch (error: any) {
      logger.error(`Erro ao buscar dados básicos do CNPJ ${cnpj}:`, error);
      return null;
    }
  }

  /**
   * Enriquece dados com LinkedIn, telefones adicionais, faturamento
   */
  async enrichData(basicData: CNPJBasicData): Promise<EnrichedCNPJData> {
    const enriched: EnrichedCNPJData = {
      ...basicData,
      representantes: [],
      telefones: [],
    };

    // Processar QSA (Quadro de Sócios e Administradores)
    if (basicData.qsa && basicData.qsa.length > 0) {
      enriched.representantes = await Promise.all(
        basicData.qsa
          .filter(q =>
            q.qualificacao.toLowerCase().includes('administrador') ||
            q.qualificacao.toLowerCase().includes('sócio') ||
            q.qualificacao.toLowerCase().includes('diretor') ||
            q.qualificacao.toLowerCase().includes('presidente')
          )
          .slice(0, 5) // Limitar a 5 representantes principais
          .map(async (qsa) => ({
            nome: qsa.nome,
            cargo: qsa.qualificacao,
            linkedinUrl: await this.findLinkedInProfile(
              qsa.nome,
              basicData.razaoSocial
            ),
          }))
      );
    }

    // Coletar telefones
    const phones = new Set<string>();
    if (basicData.telefone) {
      phones.add(basicData.telefone);
    }

    // Buscar telefones adicionais via Google (se configurado)
    const additionalPhones = await this.findAdditionalPhones(
      basicData.razaoSocial,
      basicData.cnpj
    );
    additionalPhones.forEach(phone => phones.add(phone));

    enriched.telefones = Array.from(phones);

    // Estimar faturamento e funcionários baseado em porte e capital social
    enriched.faturamentoEstimado = this.estimateRevenue(
      basicData.porte,
      basicData.capitalSocial
    );
    enriched.numeroFuncionarios = this.estimateEmployees(basicData.porte);

    return enriched;
  }

  /**
   * Busca perfil do LinkedIn via Google Custom Search
   */
  private async findLinkedInProfile(
    name: string,
    company: string
  ): Promise<string | undefined> {
    const { apiKey, searchEngineId } = await settingsService.getGoogleConfig();

    if (!apiKey || !searchEngineId) {
      return undefined;
    }

    try {
      const query = `"${name}" ${company} site:linkedin.com/in`;

      const response = await axios.get(
        'https://www.googleapis.com/customsearch/v1',
        {
          params: {
            key: apiKey,
            cx: searchEngineId,
            q: query,
            num: 1,
          },
          timeout: 5000,
        }
      );

      if (response.data.items && response.data.items.length > 0) {
        return response.data.items[0].link;
      }
    } catch (error) {
      logger.warn(`Erro ao buscar LinkedIn para ${name}:`, error);
    }

    return undefined;
  }

  /**
   * Busca telefones adicionais
   */
  private async findAdditionalPhones(
    companyName: string,
    cnpj: string
  ): Promise<string[]> {
    const phones: string[] = [];

    // Implementação futura: Google Places API, scraping autorizado, etc.
    // Por enquanto, retornar array vazio

    return phones;
  }

  /**
   * Estima faturamento baseado em porte e capital social
   */
  private estimateRevenue(
    porte?: string,
    capitalSocial?: string
  ): string | undefined {
    if (!porte) return undefined;

    const porteNormalizado = porte.toLowerCase();

    if (porteNormalizado.includes('mei') || porteNormalizado.includes('micro')) {
      return 'Até R$ 360 mil/ano';
    } else if (porteNormalizado.includes('pequeno')) {
      return 'R$ 360 mil - R$ 4,8 milhões/ano';
    } else if (porteNormalizado.includes('médio') || porteNormalizado.includes('medio')) {
      return 'R$ 4,8 milhões - R$ 300 milhões/ano';
    } else if (porteNormalizado.includes('grande')) {
      return 'Acima de R$ 300 milhões/ano';
    }

    return undefined;
  }

  /**
   * Estima número de funcionários baseado em porte
   */
  private estimateEmployees(porte?: string): string | undefined {
    if (!porte) return undefined;

    const porteNormalizado = porte.toLowerCase();

    if (porteNormalizado.includes('mei')) {
      return '1 funcionário';
    } else if (porteNormalizado.includes('micro')) {
      return '1-9 funcionários';
    } else if (porteNormalizado.includes('pequeno')) {
      return '10-49 funcionários';
    } else if (porteNormalizado.includes('médio') || porteNormalizado.includes('medio')) {
      return '50-249 funcionários';
    } else if (porteNormalizado.includes('grande')) {
      return '250+ funcionários';
    }

    return undefined;
  }

  /**
   * Mapeia resposta da BrasilAPI
   */
  private mapBrasilApiResponse(data: any): CNPJBasicData {
    return {
      cnpj: data.cnpj,
      razaoSocial: data.razao_social || data.nome_fantasia,
      nomeFantasia: data.nome_fantasia,
      situacao: data.descricao_situacao_cadastral || data.situacao,
      dataAbertura: data.data_inicio_atividade || data.data_abertura,
      capitalSocial: data.capital_social?.toString(),
      naturezaJuridica: data.natureza_juridica,
      porte: data.porte,
      atividadePrincipal: data.cnae_fiscal_principal
        ? {
            codigo: data.cnae_fiscal_principal.codigo,
            descricao: data.cnae_fiscal_principal.descricao,
          }
        : undefined,
      telefone: data.ddd_telefone_1
        ? `(${data.ddd_telefone_1.substring(0, 2)}) ${data.ddd_telefone_1.substring(2)}`
        : undefined,
      endereco: {
        logradouro: data.logradouro || '',
        numero: data.numero || '',
        complemento: data.complemento,
        bairro: data.bairro || '',
        cidade: data.municipio || '',
        uf: data.uf || '',
        cep: data.cep || '',
      },
      qsa: data.qsa?.map((q: any) => ({
        nome: q.nome_socio || q.nome,
        qualificacao: q.qualificacao_socio || q.qualificacao || '',
      })),
    };
  }

  /**
   * Mapeia resposta da ReceitaWS
   */
  private mapReceitaWSResponse(data: any): CNPJBasicData {
    return {
      cnpj: data.cnpj,
      razaoSocial: data.nome,
      nomeFantasia: data.fantasia,
      situacao: data.situacao,
      dataAbertura: data.abertura,
      capitalSocial: data.capital_social,
      naturezaJuridica: data.natureza_juridica,
      porte: data.porte,
      atividadePrincipal: data.atividade_principal?.[0]
        ? {
            codigo: data.atividade_principal[0].code,
            descricao: data.atividade_principal[0].text,
          }
        : undefined,
      telefone: data.telefone,
      email: data.email,
      endereco: {
        logradouro: data.logradouro || '',
        numero: data.numero || '',
        complemento: data.complemento,
        bairro: data.bairro || '',
        cidade: data.municipio || '',
        uf: data.uf || '',
        cep: data.cep || '',
      },
      qsa: data.qsa?.map((q: any) => ({
        nome: q.nome,
        qualificacao: q.qual || '',
      })),
    };
  }

  /**
   * Busca dados com cache (banco de dados)
   */
  async getEnrichedData(cnpj: string): Promise<EnrichedCNPJData | null> {
    const cleanCnpj = cnpj.replace(/\D/g, '');

    // Verificar cache
    const cached = await prisma.cNPJDataCache.findUnique({
      where: { cnpj: cleanCnpj },
    });

    if (cached && cached.expiresAt > new Date() && cached.enrichedData) {
      logger.info(`Cache hit para CNPJ ${cleanCnpj}`);
      return JSON.parse(cached.enrichedData);
    }

    // Buscar dados frescos
    logger.info(`Buscando dados frescos para CNPJ ${cleanCnpj}`);
    const basicData = await this.fetchBasicData(cleanCnpj);

    if (!basicData) {
      return null;
    }

    const enrichedData = await this.enrichData(basicData);

    // Salvar no cache
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + config.cnpjQuery.cacheExpirationHours);

    await prisma.cNPJDataCache.upsert({
      where: { cnpj: cleanCnpj },
      create: {
        cnpj: cleanCnpj,
        rawData: JSON.stringify(basicData),
        enrichedData: JSON.stringify(enrichedData),
        expiresAt,
      },
      update: {
        rawData: JSON.stringify(basicData),
        enrichedData: JSON.stringify(enrichedData),
        lastUpdated: new Date(),
        expiresAt,
      },
    });

    return enrichedData;
  }

  /**
   * Processa múltiplos CNPJs em lote
   */
  async batchEnrich(cnpjs: string[]): Promise<EnrichedCNPJData[]> {
    const results: EnrichedCNPJData[] = [];

    // Processar em batches para não sobrecarregar as APIs
    const batchSize = config.cnpjQuery.batchSize;

    for (let i = 0; i < cnpjs.length; i += batchSize) {
      const batch = cnpjs.slice(i, i + batchSize);

      const batchResults = await Promise.allSettled(
        batch.map(cnpj => this.getEnrichedData(cnpj))
      );

      batchResults.forEach((result, index) => {
        try {
          if (result.status === 'fulfilled' && result.value) {
            results.push(result.value);
          } else if (result.status === 'rejected') {
            console.error(`CNPJ ${batch[index]} falhou:`, result.reason);
          } else {
            console.warn(`CNPJ ${batch[index]} retornou null`);
          }
        } catch (loopError) {
          console.error(`Erro no loop do forEach para ${batch[index]}:`, loopError);
        }
      });

      // Delay entre batches para respeitar rate limits
      if (i + batchSize < cnpjs.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    return results;
  }
}

export const cnpjEnrichmentService = new CNPJEnrichmentService();
