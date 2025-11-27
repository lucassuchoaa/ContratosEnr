import axios, { AxiosInstance } from 'axios';
import axiosRetry from 'axios-retry';
import FormData from 'form-data';
import fs from 'fs';
import logger from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import { settingsService } from './SettingsService';

const prisma = new PrismaClient();

interface ClickSignDocument {
  document: {
    key: string;
    path: string;
    filename: string;
    uploaded_at: string;
    updated_at: string;
    finished_at: string | null;
    deadline_at: string | null;
    status: string;
    auto_close: boolean;
    locale: string;
  };
}

interface ClickSignSigner {
  signer: {
    key: string;
    email: string;
    phone_number: string | null;
    auths: string[];
    name: string;
    documentation: string;
    birthday: string | null;
    has_documentation: boolean;
    selfie_enabled: boolean;
    handwritten_enabled: boolean;
    official_document_enabled: boolean;
    liveness_enabled: boolean;
    facial_biometrics_enabled: boolean;
    attachments_enabled: boolean;
    created_at: string;
    updated_at: string;
  };
}

interface ClickSignList {
  list: {
    key: string;
    name: string;
    message: string | null;
    status: string;
    created_at: string;
    updated_at: string;
  };
}

class ClickSignService {
  private async getClient(): Promise<AxiosInstance> {
    const { apiKey, baseUrl } = await settingsService.getClickSignConfig();

    if (!apiKey) {
      throw new Error('Chave da API ClickSign não configurada. Atualize nas configurações.');
    }

    const client = axios.create({
      baseURL: baseUrl,
      timeout: 30000,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    axiosRetry(client, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 429;
      },
    });

    return client;
  }

  async uploadDocument(filePath: string, filename: string): Promise<string> {
    try {
      logger.info('Fazendo upload de documento para ClickSign', { filename });

      const api = await this.getClient();

      const fileBuffer = fs.readFileSync(filePath);
      const base64Content = fileBuffer.toString('base64');

      const response = await api.post<ClickSignDocument>('/documents', {
        document: {
          path: `/${filename}`,
          content_base64: base64Content,
          deadline_at: null,
          auto_close: true,
          locale: 'pt-BR',
          sequence_enabled: false,
        },
      });

      const documentKey = response.data.document.key;

      logger.info('Upload concluído com sucesso', { filename, documentKey });

      await this.logIntegration('clicksign', 'upload_document', 'success', { filename }, response.data);

      return documentKey;
    } catch (error: any) {
      logger.error('Erro ao fazer upload de documento', {
        filename,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'clicksign',
        'upload_document',
        'error',
        { filename },
        null,
        error.message
      );

      throw new Error('Erro ao fazer upload do documento para ClickSign');
    }
  }

  async createSigner(name: string, email: string, cpf: string): Promise<string> {
    try {
      logger.info('Criando signatário no ClickSign', { name, email });
      const api = await this.getClient();

      const response = await api.post<ClickSignSigner>('/signers', {
        signer: {
          email,
          name,
          documentation: cpf.replace(/[^\d]/g, ''),
          birthday: null,
          has_documentation: true,
          phone_number: null,
          auths: ['email'],
        },
      });

      const signerKey = response.data.signer.key;

      logger.info('Signatário criado com sucesso', { name, email, signerKey });

      await this.logIntegration('clicksign', 'create_signer', 'success', { name, email }, response.data);

      return signerKey;
    } catch (error: any) {
      logger.error('Erro ao criar signatário', {
        name,
        email,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'clicksign',
        'create_signer',
        'error',
        { name, email },
        null,
        error.message
      );

      throw new Error('Erro ao criar signatário no ClickSign');
    }
  }

  async createSignatureList(
    documentKey: string,
    signerKeys: string[],
    message?: string
  ): Promise<string> {
    try {
      logger.info('Criando lista de assinatura', { documentKey, signerKeys });
      const api = await this.getClient();

      const response = await api.post<ClickSignList>('/lists', {
        list: {
          document_key: documentKey,
          signer_keys: signerKeys,
          message: message || 'Por favor, assine este documento.',
          skip_email: false,
        },
      });

      const listKey = response.data.list.key;

      logger.info('Lista de assinatura criada com sucesso', { documentKey, listKey });

      await this.logIntegration(
        'clicksign',
        'create_signature_list',
        'success',
        { documentKey, signerKeys },
        response.data
      );

      return listKey;
    } catch (error: any) {
      logger.error('Erro ao criar lista de assinatura', {
        documentKey,
        error: error.message,
        response: error.response?.data,
      });

      await this.logIntegration(
        'clicksign',
        'create_signature_list',
        'error',
        { documentKey, signerKeys },
        null,
        error.message
      );

      throw new Error('Erro ao criar lista de assinatura no ClickSign');
    }
  }

  async getDocumentStatus(documentKey: string): Promise<any> {
    try {
      const api = await this.getClient();
      const response = await api.get<ClickSignDocument>(`/documents/${documentKey}`);
      return response.data.document;
    } catch (error: any) {
      logger.error('Erro ao buscar status do documento', {
        documentKey,
        error: error.message,
      });
      throw new Error('Erro ao buscar status do documento');
    }
  }

  async downloadSignedDocument(documentKey: string): Promise<Buffer> {
    try {
      logger.info('Baixando documento assinado', { documentKey });
      const api = await this.getClient();

      const response = await api.get(`/documents/${documentKey}/download`, {
        responseType: 'arraybuffer',
      });

      logger.info('Documento assinado baixado com sucesso', { documentKey });

      return Buffer.from(response.data);
    } catch (error: any) {
      logger.error('Erro ao baixar documento assinado', {
        documentKey,
        error: error.message,
      });
      throw new Error('Erro ao baixar documento assinado');
    }
  }

  getSignatureUrl(documentKey: string): string {
    return `https://app.clicksign.com/sign/${documentKey}`;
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

export default new ClickSignService();
