import { Request, Response } from 'express';
import ReceitaFederalService from '../services/ReceitaFederalService';
import { validateCNPJ } from '../utils/validators';
import logger from '../utils/logger';

class CompanyController {
  async searchByCNPJ(req: Request, res: Response) {
    try {
      const { cnpj } = req.params;

      if (!cnpj || !validateCNPJ(cnpj)) {
        return res.status(400).json({
          error: 'CNPJ inválido',
          message: 'Por favor, forneça um CNPJ válido com 14 dígitos',
        });
      }

      const companyData = await ReceitaFederalService.consultarCNPJ(cnpj);

      res.json({
        success: true,
        data: companyData,
      });
    } catch (error: any) {
      logger.error('Erro no controller de busca de CNPJ', { error: error.message });

      res.status(error.message.includes('não encontrado') ? 404 : 500).json({
        error: 'Erro ao buscar CNPJ',
        message: error.message,
      });
    }
  }
}

export default new CompanyController();
