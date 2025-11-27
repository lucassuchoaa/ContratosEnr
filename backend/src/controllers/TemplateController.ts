import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import TemplateService from '../services/TemplateService';
import VariableService from '../services/VariableService';
import logger from '../utils/logger';

class TemplateController {
  async upload(req: AuthRequest, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Arquivo não enviado' });
      }

      const { name, description, templateType } = req.body;

      if (!name || !templateType) {
        return res.status(400).json({ error: 'Nome e tipo do template são obrigatórios' });
      }

      const template = await TemplateService.create({
        name,
        description,
        templateType,
        filePath: req.file.path,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        createdBy: req.user?.id,
      });

      logger.info('Template criado', { templateId: template.id, userId: req.user?.id });
      res.json(template);
    } catch (error: any) {
      logger.error('Erro ao criar template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async list(req: AuthRequest, res: Response) {
    try {
      const { activeOnly } = req.query;
      const filters = activeOnly === 'true' ? { isActive: true } : undefined;

      const templates = await TemplateService.list(filters);

      // Parse JSON das variáveis
      const templatesWithParsedVars = templates.map((t) => ({
        ...t,
        variables: JSON.parse(t.variables),
      }));

      res.json(templatesWithParsedVars);
    } catch (error: any) {
      logger.error('Erro ao listar templates', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const template = await TemplateService.getById(id);

      if (!template) {
        return res.status(404).json({ error: 'Template não encontrado' });
      }

      res.json({
        ...template,
        variables: JSON.parse(template.variables),
      });
    } catch (error: any) {
      logger.error('Erro ao buscar template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      await TemplateService.delete(id);

      logger.info('Template deletado', { templateId: id, userId: req.user?.id });
      res.json({ success: true });
    } catch (error: any) {
      logger.error('Erro ao deletar template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async toggleActive(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const template = await TemplateService.toggleActive(id);

      logger.info('Template ativado/desativado', {
        templateId: id,
        isActive: template.isActive,
      });
      res.json(template);
    } catch (error: any) {
      logger.error('Erro ao alterar status do template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async getAvailableVariables(req: AuthRequest, res: Response) {
    res.json(VariableService.getAvailableVariables());
  }
}

export default new TemplateController();
