import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config';
import { logger } from '../utils/logger';

/**
 * Verifica se usuário tem permissão específica
 */
export function checkPermission(permission: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as any).user;

      if (!user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      // Buscar usuário com role
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { role: true },
      });

      if (!dbUser || !dbUser.role) {
        res.status(403).json({ error: 'Usuário sem role definida' });
        return;
      }

      const permissions = JSON.parse(dbUser.role.permissions);

      // Verificar permissão específica
      const hasPermission = checkUserPermission(permissions, permission);

      if (!hasPermission) {
        logger.warn(
          `Usuário ${user.id} tentou acessar ${permission} sem permissão`
        );
        res.status(403).json({
          error: 'Acesso negado',
          message: `Você não tem permissão para: ${permission}`,
        });
        return;
      }

      // Anexar permissions ao user no request
      (req as any).user.permissions = permissions;
      (req as any).user.role = dbUser.role;

      next();
    } catch (error: any) {
      logger.error('Erro ao verificar permissão:', error);
      res.status(500).json({ error: 'Erro ao verificar permissões' });
    }
  };
}

/**
 * Verifica se usuário tem nível de role mínimo
 */
export function requireRoleLevel(minLevel: number) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as any).user;

      if (!user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { role: true },
      });

      if (!dbUser || !dbUser.role) {
        res.status(403).json({ error: 'Usuário sem role definida' });
        return;
      }

      // Nível menor = mais permissões (0 = SuperAdmin)
      if (dbUser.role.level > minLevel) {
        logger.warn(
          `Usuário ${user.id} (level ${dbUser.role.level}) tentou acessar recurso que requer level ${minLevel}`
        );
        res.status(403).json({
          error: 'Acesso negado',
          message: 'Você não tem nível de acesso suficiente',
          required: minLevel,
          current: dbUser.role.level,
        });
        return;
      }

      (req as any).user.role = dbUser.role;

      next();
    } catch (error: any) {
      logger.error('Erro ao verificar nível de role:', error);
      res.status(500).json({ error: 'Erro ao verificar nível de acesso' });
    }
  };
}

/**
 * Middleware apenas para SuperAdmin (level 0)
 */
export const requireSuperAdmin = requireRoleLevel(0);

/**
 * Middleware para Admin ou superior (level ≤ 1)
 */
export const requireAdmin = requireRoleLevel(1);

/**
 * Helper para verificar permissão em objeto de permissions
 */
function checkUserPermission(permissions: any, permissionKey: string): boolean {
  // Permissões podem ser booleanas diretas ou objetos
  const keys = permissionKey.split('.');

  let current = permissions;

  for (const key of keys) {
    if (current === undefined || current === null) {
      return false;
    }

    current = current[key];
  }

  // Se é objeto (ex: cnpjQuery: {enabled: true}), verificar enabled
  if (typeof current === 'object' && current !== null) {
    return current.enabled === true;
  }

  // Se é boolean direto
  return current === true;
}

/**
 * Middleware combinado: auth + permission
 */
export function requirePermission(permission: string) {
  return [checkPermission(permission)];
}
