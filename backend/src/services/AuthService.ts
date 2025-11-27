import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import config from '../config';
import logger from '../utils/logger';

const prisma = new PrismaClient();

class AuthService {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.isActive || !user.password) {
      throw new Error('Credenciais inválidas');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new Error('Credenciais inválidas');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const accessToken = this.generateAccessToken(user.id);
    const refreshToken = await this.generateRefreshToken(user.id);

    logger.info('Login successful', { userId: user.id, email: user.email });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
          ? {
              id: user.role.id,
              name: user.role.name,
              level: user.role.level,
              permissions: JSON.parse(user.role.permissions),
            }
          : null,
      },
    };
  }

  async refreshToken(token: string) {
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new Error('Token inválido ou expirado');
    }

    const accessToken = this.generateAccessToken(storedToken.userId);

    return { accessToken };
  }

  async logout(refreshToken: string) {
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

  generateAccessToken(userId: string): string {
    return jwt.sign({ userId }, config.security.jwtSecret, {
      expiresIn: '1h',
    });
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const token = jwt.sign({ userId }, config.security.jwtSecret, {
      expiresIn: '7d',
    });

    await prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return token;
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return jwt.verify(token, config.security.jwtSecret);
    } catch (error) {
      throw new Error('Token inválido');
    }
  }
}

export default new AuthService();
