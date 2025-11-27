# ⚡ Configuração de Portas - Quick Start

## 🔌 Novas Portas

Para evitar conflito com outros projetos:

| Serviço | Porta Anterior | Porta Nova | URL |
|---------|----------------|------------|-----|
| **Backend** | 3001 | **3002** | `http://localhost:3002` |
| **Frontend** | 5173 | **5174** | `http://localhost:5174` |

## 🚀 Como Iniciar

### 1. Configure as variáveis de ambiente

**Backend:**
```bash
cd backend
cp .env.example .env
# As portas já estão configuradas em .env.example
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
# A URL da API já está configurada
```

### 2. Instale e inicie

**Backend:**
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed-roles.ts
npm run dev
```
✅ Rodando em: `http://localhost:3002`

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
✅ Rodando em: `http://localhost:5174`

## 📍 URLs da Aplicação

Após iniciar ambos os servidores:

- 🏠 **Home**: http://localhost:5174
- 🔐 **Login**: http://localhost:5174/admin/login
- 📊 **Dashboard**: http://localhost:5174/admin/dashboard
- 🔍 **CNPJ Query**: http://localhost:5174/cnpj-query
- ⚙️ **Admin CNPJ**: http://localhost:5174/admin/cnpj

## ⚠️ Importante: Google OAuth

Se você for configurar Google OAuth, use a nova porta nas redirect URIs:

```
http://localhost:3002/api/auth/callback/google
```

Configure em: https://console.cloud.google.com/

## 📝 Arquivos Atualizados

Todos os seguintes arquivos já estão com as novas portas:

✅ `backend/.env.example` (PORT=3002, FRONTEND_URL=5174)
✅ `backend/src/config/index.ts` (defaults atualizados)
✅ `frontend/.env.example` (VITE_API_URL com porta 3002)
✅ `frontend/vite.config.ts` (porta 5174, proxy para 3002)
✅ `frontend/src/services/cnpjApi.ts` (API_URL default 3002)
✅ Todos os arquivos `.md` de documentação

## 🔍 Verificar se as portas estão livres

**macOS/Linux:**
```bash
lsof -i :3002
lsof -i :5174
```

**Windows:**
```bash
netstat -ano | findstr :3002
netstat -ano | findstr :5174
```

Se estiverem ocupadas, mate os processos ou escolha outras portas.

## 🎯 Pronto!

Sistema configurado e pronto para uso nas novas portas! 🎉

Consulte `PORTAS_CONFIGURADAS.md` para mais detalhes.
