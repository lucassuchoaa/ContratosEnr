import crypto from 'crypto-js';
import { prisma, config } from '../config';
import { hubspotEnhancedService } from './hubspotEnhanced.service';
import logger from '../utils/logger';

interface ApiSettingsResponse {
  brasilApi: {
    baseUrl: string;
  };
  google: {
    configured: boolean;
    searchEngineId: string | null;
  };
  clicksign: {
    configured: boolean;
    baseUrl: string;
  };
  hubspot: {
    configured: boolean;
  };
}

interface UpdateApiSettingsInput {
  brasilApiBaseUrl?: string;
  googleApiKey?: string;
  googleSearchEngineId?: string;
  clicksignApiKey?: string;
  clicksignBaseUrl?: string;
  hubspotApiKey?: string;
}

interface IntegrationStatus {
  id: string;
  name: string;
  description: string;
  connected: boolean;
  lastSuccessAt?: string | null;
  lastErrorAt?: string | null;
  lastErrorMessage?: string | null;
}

const REMOVE_TOKEN = '__REMOVE__';

class SettingsService {
  private encrypt(value: string): string {
    return crypto.AES.encrypt(value, config.security.encryptionKey).toString();
  }

  private decrypt(value?: string | null): string | null {
    if (!value) return null;
    try {
      const bytes = crypto.AES.decrypt(value, config.security.encryptionKey);
      const decrypted = bytes.toString(crypto.enc.Utf8);
      return decrypted || null;
    } catch (error) {
      logger.error('Erro ao descriptografar configuração', { error });
      return null;
    }
  }

  private async getSetting<T = Record<string, unknown>>(key: string): Promise<T | null> {
    const record = await prisma.systemSettings.findUnique({
      where: { key },
    });

    if (!record) {
      return null;
    }

    try {
      return JSON.parse(record.value) as T;
    } catch (error) {
      logger.error('Erro ao fazer parse de configuração', { key, error });
      return null;
    }
  }

  private async saveSetting(
    key: string,
    value: Record<string, unknown>,
    description?: string
  ): Promise<void> {
    await prisma.systemSettings.upsert({
      where: { key },
      update: {
        value: JSON.stringify(value),
        description,
        updatedAt: new Date(),
      },
      create: {
        key,
        value: JSON.stringify(value),
        description,
      },
    });
  }

  async getApiSettings(): Promise<ApiSettingsResponse> {
    const [googleSetting, clicksignSetting, brasilSetting] = await Promise.all([
      this.getSetting<{ apiKey?: string | null; searchEngineId?: string | null }>('api.google'),
      this.getSetting<{ apiKey?: string | null; baseUrl?: string }>('api.clicksign'),
      this.getSetting<{ baseUrl?: string }>('api.brasilapi'),
    ]);

    const hubspotConfig = await prisma.hubSpotConfig.findFirst({
      where: { isActive: true },
    });

    return {
      brasilApi: {
        baseUrl: brasilSetting?.baseUrl || config.brasilApi.baseUrl,
      },
      google: {
        configured: Boolean(googleSetting?.apiKey),
        searchEngineId: googleSetting?.searchEngineId || null,
      },
      clicksign: {
        configured: Boolean(clicksignSetting?.apiKey || config.clicksign.apiKey),
        baseUrl: clicksignSetting?.baseUrl || config.clicksign.baseUrl,
      },
      hubspot: {
        configured: Boolean(hubspotConfig || config.hubspot.apiKey),
      },
    };
  }

  async updateApiSettings(payload: UpdateApiSettingsInput): Promise<void> {
    if (payload.brasilApiBaseUrl) {
      await this.saveSetting(
        'api.brasilapi',
        { baseUrl: payload.brasilApiBaseUrl },
        'Configuração da BrasilAPI'
      );
    }

    if (
      payload.googleApiKey !== undefined ||
      payload.googleSearchEngineId !== undefined
    ) {
      const existing =
        (await this.getSetting<{ apiKey?: string | null; searchEngineId?: string }>(
          'api.google'
        )) || {};

      let apiKey = existing.apiKey ?? null;

      if (payload.googleApiKey !== undefined) {
        if (payload.googleApiKey === REMOVE_TOKEN) {
          apiKey = null;
        } else if (payload.googleApiKey.trim() !== '') {
          apiKey = this.encrypt(payload.googleApiKey.trim());
        }
      }

      const searchEngineId =
        payload.googleSearchEngineId !== undefined
          ? payload.googleSearchEngineId
          : existing.searchEngineId ?? '';

      await this.saveSetting(
        'api.google',
        {
          apiKey,
          searchEngineId,
        },
        'Configuração Google Custom Search'
      );
    }

    if (
      payload.clicksignApiKey !== undefined ||
      payload.clicksignBaseUrl !== undefined
    ) {
      const existing =
        (await this.getSetting<{ apiKey?: string | null; baseUrl?: string }>(
          'api.clicksign'
        )) || {};

      let apiKey = existing.apiKey ?? null;
      let baseUrl = existing.baseUrl || config.clicksign.baseUrl;

      if (payload.clicksignApiKey !== undefined) {
        if (payload.clicksignApiKey === REMOVE_TOKEN) {
          apiKey = null;
        } else if (payload.clicksignApiKey.trim() !== '') {
          apiKey = this.encrypt(payload.clicksignApiKey.trim());
        }
      }

      if (payload.clicksignBaseUrl) {
        baseUrl = payload.clicksignBaseUrl;
      }

      await this.saveSetting(
        'api.clicksign',
        {
          apiKey,
          baseUrl,
        },
        'Configuração ClickSign'
      );
    }

    if (payload.hubspotApiKey !== undefined) {
      if (payload.hubspotApiKey === REMOVE_TOKEN) {
        await prisma.hubSpotConfig.deleteMany({
          where: { userId: 'system' },
        });
      } else if (payload.hubspotApiKey.trim() !== '') {
        await hubspotEnhancedService.saveApiKey('system', payload.hubspotApiKey.trim());
      }
    }
  }

  async getGoogleConfig(): Promise<{ apiKey: string | null; searchEngineId: string | null }> {
    const setting =
      (await this.getSetting<{ apiKey?: string | null; searchEngineId?: string }>(
        'api.google'
      )) || {};

    const apiKey = this.decrypt(setting.apiKey) || config.dataEnrichment.googleSearchApiKey || null;
    const searchEngineId =
      setting.searchEngineId || config.dataEnrichment.googleSearchEngineId || null;

    return {
      apiKey,
      searchEngineId,
    };
  }

  async getBrasilApiConfig(): Promise<{ baseUrl: string }> {
    const setting = await this.getSetting<{ baseUrl?: string }>('api.brasilapi');
    return {
      baseUrl: setting?.baseUrl || config.brasilApi.baseUrl,
    };
  }

  async getClickSignConfig(): Promise<{ apiKey: string | null; baseUrl: string }> {
    const setting =
      (await this.getSetting<{ apiKey?: string | null; baseUrl?: string }>('api.clicksign')) ||
      {};

    const apiKey = this.decrypt(setting.apiKey) || config.clicksign.apiKey || null;
    const baseUrl = setting.baseUrl || config.clicksign.baseUrl;

    return {
      apiKey,
      baseUrl,
    };
  }

  async getHubSpotApiKey(): Promise<string | null> {
    const systemKey = await hubspotEnhancedService.getUserApiKey('system');
    if (systemKey) {
      return systemKey;
    }

    const anyConfig = await prisma.hubSpotConfig.findFirst({
      orderBy: { updatedAt: 'desc' },
    });

    if (anyConfig) {
      return this.decrypt(anyConfig.apiKey);
    }

    return config.hubspot.apiKey || null;
  }

  async getIntegrationStatus(): Promise<{ services: IntegrationStatus[] }> {
    const [hubspotKey, clicksignConfig, brasilConfig] = await Promise.all([
      this.getHubSpotApiKey(),
      this.getClickSignConfig(),
      this.getBrasilApiConfig(),
    ]);

    const [hubspotSuccess, hubspotError, clicksignSuccess, clicksignError, brasilSuccess] =
      await Promise.all([
        prisma.integrationLog.findFirst({
          where: { service: 'hubspot', status: 'success' },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.integrationLog.findFirst({
          where: { service: 'hubspot', status: 'error' },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.integrationLog.findFirst({
          where: { service: 'clicksign', status: 'success' },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.integrationLog.findFirst({
          where: { service: 'clicksign', status: 'error' },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.integrationLog.findFirst({
          where: { service: 'brasilapi', status: 'success' },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    const services: IntegrationStatus[] = [
      {
        id: 'hubspot',
        name: 'HubSpot',
        description: 'Integração com CRM HubSpot',
        connected: Boolean(hubspotKey),
        lastSuccessAt: hubspotSuccess?.createdAt.toISOString() ?? null,
        lastErrorAt: hubspotError?.createdAt.toISOString() ?? null,
        lastErrorMessage: hubspotError?.errorMessage ?? null,
      },
      {
        id: 'clicksign',
        name: 'ClickSign',
        description: 'Assinatura eletrônica de contratos',
        connected: Boolean(clicksignConfig.apiKey),
        lastSuccessAt: clicksignSuccess?.createdAt.toISOString() ?? null,
        lastErrorAt: clicksignError?.createdAt.toISOString() ?? null,
        lastErrorMessage: clicksignError?.errorMessage ?? null,
      },
      {
        id: 'brasilapi',
        name: 'BrasilAPI',
        description: 'Consulta de dados públicos de CNPJ',
        connected: Boolean(brasilConfig.baseUrl),
        lastSuccessAt: brasilSuccess?.createdAt.toISOString() ?? null,
      },
    ];

    return { services };
  }
}

export const settingsService = new SettingsService();
export { REMOVE_TOKEN };



