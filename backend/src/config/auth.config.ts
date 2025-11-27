import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./database";
import type { NextAuthConfig, DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";

// Extend the default session type
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: {
        id: string;
        name: string;
        level: number;
        permissions: any;
      };
      approved: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    roleId: string;
    approved: boolean;
    googleId?: string;
  }
}

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false;

      // Verificar se o email está pré-aprovado
      const preApproved = await prisma.preApprovedEmail.findUnique({
        where: { email: user.email, used: false },
      });

      if (!preApproved) {
        console.log(`Email não pré-aprovado: ${user.email}`);
        return false; // Não permitir login se não estiver pré-aprovado
      }

      // Se é o primeiro login (account existe), marcar pré-aprovação como usada
      if (account && preApproved && !preApproved.used) {
        await prisma.preApprovedEmail.update({
          where: { id: preApproved.id },
          data: {
            used: true,
            usedAt: new Date(),
          },
        });

        // Criar ou atualizar usuário com o roleId da pré-aprovação
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        if (!existingUser) {
          await prisma.user.create({
            data: {
              email: user.email!,
              name: user.name || "",
              image: user.image,
              googleId: account.providerAccountId,
              roleId: preApproved.roleId,
              approved: true,
              isActive: true,
            },
          });
        } else {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: {
              googleId: account.providerAccountId,
              approved: true,
              lastLoginAt: new Date(),
            },
          });
        }
      }

      return true;
    },

    async session({ session, user }) {
      if (session.user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          include: {
            role: true,
          },
        });

        if (dbUser) {
          session.user.id = user.id;
          session.user.approved = dbUser.approved;
          session.user.role = {
            id: dbUser.role.id,
            name: dbUser.role.name,
            level: dbUser.role.level,
            permissions: JSON.parse(dbUser.role.permissions),
          };

          // Atualizar lastLoginAt
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });
        }
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      // Após login, redirecionar para dashboard
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return `${baseUrl}/dashboard`;
    },
  },
  pages: {
    signIn: "/login",
    error: "/auth/error",
  },
  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: process.env.NODE_ENV === "development",
};
