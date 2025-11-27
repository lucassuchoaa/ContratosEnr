# 🔐 Guia Completo do Sistema Admin

## ✅ O Que Foi Criado

### Backend - Banco de Dados
- ✅ Schema Prisma atualizado (User, RefreshToken, ContractTemplate)
- ✅ Migração criada e aplicada
- ✅ Seed executado com sucesso
- ✅ Dependências instaladas (bcrypt, jsonwebtoken)

### Backend - Serviços
- ✅ AuthService (login, refresh, logout, tokens)
- ✅ authMiddleware (proteção de rotas)

## 📋 Credenciais de Acesso

**Usuário Admin Padrão:**
- **Email**: `admin@sistema.com.br`
- **Senha**: `Admin123!@#`

## 🚀 Próximos Passos para Completar

### Backend - Faltam Criar:

#### 1. AuthController (`backend/src/controllers/AuthController.ts`)
```typescript
import { Request, Response } from 'express';
import AuthService from '../services/AuthService';
import { AuthRequest } from '../middleware/authMiddleware';

class AuthController {
  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);
    res.json(result);
  }

  async refresh(req: Request, res: Response) {
    const { refreshToken } = req.body;
    const result = await AuthService.refreshToken(refreshToken);
    res.json(result);
  }

  async logout(req: Request, res: Response) {
    const { refreshToken } = req.body;
    await AuthService.logout(refreshToken);
    res.json({ success: true });
  }

  async me(req: AuthRequest, res: Response) {
    res.json({ user: req.user });
  }
}

export default new AuthController();
```

#### 2. AdminContractController (`backend/src/controllers/AdminContractController.ts`)
```typescript
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

class AdminContractController {
  async list(req: AuthRequest, res: Response) {
    const { page = '1', limit = '10', status, search } = req.query;

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { company: { cnpj: { contains: search as string } } },
        { company: { razaoSocial: { contains: search as string } } },
      ];
    }

    const contracts = await prisma.contract.findMany({
      where,
      include: { company: true },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.contract.count({ where });

    res.json({ contracts, total, page: Number(page), limit: Number(limit) });
  }

  async stats(req: AuthRequest, res: Response) {
    const stats = await prisma.contract.groupBy({
      by: ['status'],
      _count: true,
    });

    const total = await prisma.contract.count();

    res.json({
      total,
      byStatus: stats.reduce((acc, s) => {
        acc[s.status] = s._count;
        return acc;
      }, {} as any),
    });
  }

  async getById(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const contract = await prisma.contract.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contrato não encontrado' });
    }

    res.json(contract);
  }

  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { adminNotes } = req.body;

    const contract = await prisma.contract.update({
      where: { id },
      data: {
        adminNotes,
        updatedBy: req.user?.id,
      },
    });

    res.json(contract);
  }
}

export default new AdminContractController();
```

#### 3. Atualizar Rotas (`backend/src/routes/index.ts`)

Adicione as rotas de admin:

```typescript
import { authMiddleware } from '../middleware/authMiddleware';
import AuthController from '../controllers/AuthController';
import AdminContractController from '../controllers/AdminContractController';

// Auth routes (públicas)
router.post('/auth/login', AuthController.login);
router.post('/auth/refresh', AuthController.refresh);
router.post('/auth/logout', AuthController.logout);
router.get('/auth/me', authMiddleware, AuthController.me);

// Admin routes (protegidas)
router.get('/admin/contracts', authMiddleware, AdminContractController.list);
router.get('/admin/contracts/stats', authMiddleware, AdminContractController.stats);
router.get('/admin/contracts/:id', authMiddleware, AdminContractController.getById);
router.put('/admin/contracts/:id', authMiddleware, AdminContractController.update);
```

### Frontend - Criar:

#### 1. AuthContext (`frontend/src/contexts/AuthContext.tsx`)
```tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextData {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data.user);
    } catch (error) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await axios.post('/api/auth/login', { email, password });
    const { accessToken, refreshToken, user } = response.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

    setUser(user);
  };

  const logout = () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      axios.post('/api/auth/logout', { refreshToken }).catch(() => {});
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

#### 2. LoginPage (`frontend/src/admin/LoginPage.tsx`)
```tsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6">Área Administrativa</h1>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="label">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              required
            />
          </div>

          <div className="mb-6">
            <label className="label">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required
            />
          </div>

          {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-4 text-sm text-gray-600">
          <p>Credenciais padrão:</p>
          <p>Email: admin@sistema.com.br</p>
          <p>Senha: Admin123!@#</p>
        </div>
      </div>
    </div>
  );
};
```

#### 3. DashboardPage (`frontend/src/admin/DashboardPage.tsx`)
```tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export const DashboardPage = () => {
  const [stats, setStats] = useState<any>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const { user, logout } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [statsRes, contractsRes] = await Promise.all([
      axios.get('/api/admin/contracts/stats'),
      axios.get('/api/admin/contracts?limit=10'),
    ]);

    setStats(statsRes.data);
    setContracts(contractsRes.data.contracts);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard Admin</h1>
          <div className="flex items-center gap-4">
            <span>Olá, {user?.name}</span>
            <button onClick={logout} className="btn btn-secondary">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="card">
              <h3 className="text-lg font-semibold">Total</h3>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold">Assinados</h3>
              <p className="text-3xl font-bold text-green-600">
                {stats.byStatus.signed || 0}
              </p>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold">Pendentes</h3>
              <p className="text-3xl font-bold text-yellow-600">
                {stats.byStatus.sent || 0}
              </p>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold">Rascunhos</h3>
              <p className="text-3xl font-bold text-gray-600">
                {stats.byStatus.draft || 0}
              </p>
            </div>
          </div>
        )}

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Contratos Recentes</h2>
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Empresa</th>
                <th className="text-left py-2">CNPJ</th>
                <th className="text-left py-2">Status</th>
                <th className="text-left py-2">Data</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <tr key={contract.id} className="border-b">
                  <td className="py-2">{contract.company.razaoSocial}</td>
                  <td className="py-2">{contract.company.cnpj}</td>
                  <td className="py-2">
                    <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-sm">
                      {contract.status}
                    </span>
                  </td>
                  <td className="py-2">
                    {new Date(contract.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
```

#### 4. Atualizar App.tsx

Adicione as rotas admin:

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './admin/LoginPage';
import { DashboardPage } from './admin/DashboardPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/admin/login" />;

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

// Em main.tsx, envolva com BrowserRouter e AuthProvider
<BrowserRouter>
  <AuthProvider>
    <AppRoutes />
  </AuthProvider>
</BrowserRouter>
```

## 📦 Dependências Frontend

Instale react-router-dom:
```bash
cd frontend
npm install react-router-dom
```

## 🚀 Testando o Sistema

1. **Reiniciar Servidores:**
```bash
cd backend && npm run dev
cd frontend && npm run dev
```

2. **Acessar Admin:**
- URL: `http://localhost:5174/admin/login`
- Email: `admin@sistema.com.br`
- Senha: `Admin123!@#`

3. **Testar API Diretamente:**
```bash
# Login
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sistema.com.br","password":"Admin123!@#"}'

# Stats (use o token recebido)
curl http://localhost:3002/api/admin/contracts/stats \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 📋 TODO - Funcionalidades Adicionais

- [ ] CRUD de Templates (TemplateController + TemplatesPage)
- [ ] Filtros avançados no dashboard
- [ ] Paginação completa
- [ ] Download de contratos
- [ ] Edição de contratos
- [ ] 2FA (autenticação de dois fatores)
- [ ] Logs de auditoria
- [ ] Permissões por função (roles)

## 🎯 Arquivos Já Criados

Backend:
- ✅ `prisma/schema.prisma` (atualizado)
- ✅ `prisma/seed.ts`
- ✅ `src/services/AuthService.ts`
- ✅ `src/middleware/authMiddleware.ts`

Faltam Criar:
- ❌ `src/controllers/AuthController.ts`
- ❌ `src/controllers/AdminContractController.ts`
- ❌ Atualizar `src/routes/index.ts`

Frontend:
- ❌ `src/contexts/AuthContext.tsx`
- ❌ `src/admin/LoginPage.tsx`
- ❌ `src/admin/DashboardPage.tsx`
- ❌ Atualizar `src/App.tsx` e `src/main.tsx`

---

**Com este guia, você tem tudo para completar o sistema admin!** 🚀
