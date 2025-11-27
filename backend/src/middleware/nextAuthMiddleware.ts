import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config';
import { logger } from '../utils/logger';

/**
 * Middleware de autenticação NextAuth
 * IMPORTANTE: Por enquanto, vamos usar o authMiddleware JWT existente
 * Este arquivo serve como referência para quando NextAuth estiver totalmente integrado
 *
 * Para usar NextAuth no Express, precisaríamos:
 * 1. Migrar para Next.js completo OU
 * 2. Implementar verificação de session cookie
 *
 * Por ora, continuamos usando JWT tokens
 */

/**
 * Middleware simplificado que verifica user anexado ao request
 * (Usado após authMiddleware existente)
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = (req as any).user;

  if (!user) {
    res.status(401).json({
      error: 'Não autenticado',
      message: 'Você precisa estar logado para acessar este recurso',
    });
    return;
  }

  // Carregar role e permissions se não existirem
  if (!user.role) {
    try {
      const fullUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { role: true },
      });

      if (fullUser && fullUser.role) {
        (req as any).user = {
          ...user,
          role: fullUser.role,
          permissions: JSON.parse(fullUser.role.permissions),
        };
      }
    } catch (error) {
      logger.error('Erro ao carregar role do usuário:', error);
    }
  }

  next();
}

/**
 * Middleware para verificar se usuário está aprovado
 */
export async function requireApproved(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = (req as any).user;

  if (!user) {
    res.status(401).json({ error: 'Não autenticado' });
    return;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { approved: true },
  });

  if (!dbUser || !dbUser.approved) {
    res.status(403).json({
      error: 'Acesso negado',
      message: 'Sua conta ainda não foi aprovada',
    });
    return;
  }

  next();
}
