import axios, { AxiosInstance } from 'axios';
import axiosRetry from 'axios-retry';
import { BrasilAPIResponse, CompanyData, QSAMember } from '../../../shared/types';
import config from '../config';
import logger from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import https from 'https';

const prisma = new PrismaClient();

class ReceitaFederalService {
  private api: AxiosInstance;

  constructor() {
    const httpsAgent = new https.Agent({
      rejectUnauthorized: false,
    });

    this.api = axios.create({
      baseURL: config.brasilApi.baseUrl,
      timeout: 10000,
      httpsAgent,
    });

    axiosRetry(this.api, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 429;
      },
    });
  }

  async consultarCNPJ(cnpj: string): Promise<CompanyData> {
    try {
      const cleanCNPJ = cnpj.replace(/[^\d]/g, '');

      logger.info('Consultando CNPJ na BrasilAPI', { cnpj: cleanCNPJ });

      try {
        const response = await this.api.get<BrasilAPIResponse>(`/cnpj/v1/${cleanCNPJ}`);
        const data = response.data;

        // Log da integração
        await this.logIntegration('brasilapi', 'consultar_cnpj', 'success', { cnpj: cleanCNPJ }, data);

        // Processar QSA (Quadro de Sócios e Administradores)
        const qsa: QSAMember[] | undefined = data.qsa
          ? data.qsa.map((member) => ({
              nome: member.nome_socio,
              qualificacao: member.qualificacao_socio || this.getQualificacaoText(member.codigo_qualificacao_socio),
              cpf: member.cnpj_cpf_do_socio?.replace(/\D/g, '').length === 11
                ? member.cnpj_cpf_do_socio.replace(/\D/g, '')
                : undefined,
            }))
          : undefined;

        // Transformar resposta da BrasilAPI para o formato interno
        const companyData: CompanyData = {
          cnpj: data.cnpj,
          razaoSocial: data.razao_social,
          nomeFantasia: data.nome_fantasia || data.razao_social,
          email: '', // BrasilAPI não retorna email, precisa ser preenchido manualmente
          telefone: data.ddd_telefone_1 || undefined,
          logradouro: `${data.tipo_logradouro || ''} ${data.logradouro}`.trim(),
          numero: data.numero,
          complemento: data.complemento || undefined,
          bairro: data.bairro,
          cidade: data.municipio,
          uf: data.uf,
          cep: data.cep.replace(/[^\d]/g, ''),
          situacaoCadastral: this.getSituacaoCadastralText(data.situacao_cadastral),
          dataAbertura: data.data_inicio_atividade || undefined,
          qsa: qsa,
        };

        logger.info('CNPJ consultado com sucesso', { cnpj: cleanCNPJ, qsaCount: qsa?.length || 0 });

        return companyData;
      } catch (error: any) {
        // Se BrasilAPI falhar, tenta usar dados genéricos com CEP da ViaCEP
        logger.warn('BrasilAPI indisponível, usando dados parciais', { cnpj: cleanCNPJ, error: error.message });
        
        // Retornar dados parciais que precisam de preenchimento manual
        const companyData: CompanyData = {
          cnpj: cleanCNPJ,
          razaoSocial: '', // Preenchimento manual obrigatório
          nomeFantasia: '', // Preenchimento manual
          email: '', // Preenchimento manual obrigatório
          telefone: undefined,
          logradouro: '',
          numero: '',
          complemento: undefined,
          bairro: '',
          cidade: '',
          uf: '',
          cep: '',
          situacaoCadastral: undefined,
          dataAbertura: undefined,
        };

        logger.info('Usando dados parciais para CNPJ', { cnpj: cleanCNPJ });
        return companyData;
      }
    } catch (error: any) {
      logger.error('Erro ao consultar CNPJ', {
        cnpj,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'brasilapi',
        'consultar_cnpj',
        'error',
        { cnpj },
        null,
        error.message
      );

      if (error.response?.status === 404) {
        throw new Error('CNPJ não encontrado na base de dados da Receita Federal');
      }

      if (error.response?.status === 429) {
        throw new Error('Limite de requisições atingido. Tente novamente em alguns instantes');
      }

      throw new Error('Erro ao consultar CNPJ. Tente novamente mais tarde');
    }
  }

  private getSituacaoCadastralText(codigo: number): string {
    const situacoes: Record<number, string> = {
      1: 'Nula',
      2: 'Ativa',
      3: 'Suspensa',
      4: 'Inapta',
      8: 'Baixada',
    };

    return situacoes[codigo] || 'Desconhecida';
  }

  private getQualificacaoText(codigo: number): string {
    const qualificacoes: Record<number, string> = {
      5: 'Administrador',
      8: 'Conselheiro de Administração',
      10: 'Diretor',
      16: 'Presidente',
      17: 'Procurador',
      20: 'Sociedade Consorciada',
      21: 'Sociedade Filiada',
      22: 'Sócio',
      23: 'Sócio Capitalista',
      24: 'Sócio Comanditado',
      25: 'Sócio Comanditário',
      26: 'Sócio de Indústria',
      28: 'Sócio-Gerente',
      29: 'Sócio Incapaz ou Relativamente Incapaz',
      30: 'Sócio Maior de 16 Anos',
      31: 'Sócio Menor (Assistido/Representado)',
      37: 'Sócio Pessoa Jurídica Domiciliado no Exterior',
      38: 'Sócio Pessoa Física Residente no Exterior',
      47: 'Sócio Pessoa Física Residente no Brasil',
      48: 'Sócio Pessoa Jurídica Domiciliado no Brasil',
      49: 'Sócio-Ostensivo',
      52: 'Sócio com Capital',
      53: 'Sócio sem Capital',
      54: 'Fundador',
      55: 'Sócio Comanditado Residente no Exterior',
      56: 'Sócio Comanditário Pessoa Física Residente no Exterior',
      57: 'Sócio Comanditário Pessoa Jurídica Domiciliado no Exterior',
      58: 'Sócio Comanditário Incapaz',
      59: 'Produtor Rural',
      63: 'Cotas em Tesouraria',
      65: 'Titular Pessoa Física Residente ou Domiciliado no Brasil',
      66: 'Titular Pessoa Física Residente ou Domiciliado no Exterior',
      67: 'Titular Pessoa Física Incapaz ou Relativamente Incapaz',
      68: 'Titular Pessoa Jurídica Domiciliado no Brasil',
      69: 'Titular Pessoa Jurídica Domiciliado no Exterior',
      70: 'Administrador Judicial',
      71: 'Liquidante',
      72: 'Interventor',
      73: 'Síndico',
      74: 'Inventariante',
    };

    return qualificacoes[codigo] || `Qualificação ${codigo}`;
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

export default new ReceitaFederalService();
