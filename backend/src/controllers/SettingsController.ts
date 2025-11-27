import { Request, Response } from 'express';
import { settingsService, REMOVE_TOKEN } from '../services/SettingsService';
import logger from '../utils/logger';

class SettingsController {
  async getApiSettings(req: Request, res: Response): Promise<void> {
    try {
      const settings = await settingsService.getApiSettings();
      res.json(settings);
    } catch (error: any) {
      logger.error('Erro ao carregar configurações de API', { error: error.message });
      res.status(500).json({ error: 'Erro ao carregar configurações de API' });
    }
  }

  async updateApiSettings(req: Request, res: Response): Promise<void> {
    try {
      const payload = { ...req.body };

      // Normalizar campos especiais para remoção
      ['googleApiKey', 'clicksignApiKey', 'hubspotApiKey'].forEach((key) => {
        if (payload[key] === '__REMOVE__') {
          payload[key] = REMOVE_TOKEN;
        }
      });

      await settingsService.updateApiSettings(payload);
      res.json({ success: true });
    } catch (error: any) {
      logger.error('Erro ao atualizar configurações de API', { error: error.message });
      res.status(500).json({ error: 'Erro ao atualizar configurações de API' });
    }
  }

  async getIntegrationStatus(req: Request, res: Response): Promise<void> {
    try {
      const status = await settingsService.getIntegrationStatus();
      res.json(status);
    } catch (error: any) {
      logger.error('Erro ao carregar status das integrações', { error: error.message });
      res.status(500).json({ error: 'Erro ao carregar status das integrações' });
    }
  }
}

export const settingsController = new SettingsController();



