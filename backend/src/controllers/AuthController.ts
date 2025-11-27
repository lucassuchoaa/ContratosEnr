import { Request, Response } from 'express';
import AuthService from '../services/AuthService';
import { AuthRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';

class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
      }

      const result = await AuthService.login(email, password);
      res.json(result);
    } catch (error: any) {
      logger.error('Erro no login', { error: error.message });
      res.status(401).json({ error: error.message });
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token é obrigatório' });
      }

      const result = await AuthService.refreshToken(refreshToken);
      res.json(result);
    } catch (error: any) {
      logger.error('Erro ao renovar token', { error: error.message });
      res.status(401).json({ error: error.message });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await AuthService.logout(refreshToken);
      }

      res.json({ success: true });
    } catch (error: any) {
      logger.error('Erro no logout', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async me(req: AuthRequest, res: Response) {
    res.json({ user: req.user });
  }
}

export default new AuthController();
