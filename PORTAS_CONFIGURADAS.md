# 🔌 Portas Configuradas - Sistema CNPJ

## Configuração de Portas

Para evitar conflitos com outros projetos, este sistema utiliza as seguintes portas:

### Backend
- **Porta**: `3002`
- **URL**: `http://localhost:3002`
- **API**: `http://localhost:3002/api`

### Frontend
- **Porta**: `5174`
- **URL**: `http://localhost:5174`

## Arquivos Atualizados

### Backend
✅ `backend/.env.example`
```env
PORT=3002
FRONTEND_URL=http://localhost:5174
NEXTAUTH_URL=http://localhost:3002
```

### Frontend
✅ `frontend/.env.example`
```env
VITE_API_URL=http://localhost:3002/api
```

✅ `frontend/vite.config.ts`
```typescript
server: {
  port: 5174,
  proxy: {
    '/api': {
      target: 'http://localhost:3002',
      changeOrigin: true,
    },
  },
}
```

✅ `frontend/src/services/cnpjApi.ts`
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';
```

## URLs da Aplicação

### Após iniciar os servidores:

**Frontend:**
- 🏠 Home: `http://localhost:5174`
- 🔐 Login: `http://localhost:5174/admin/login`
- 📊 Dashboard: `http://localhost:5174/admin/dashboard`
- 🔍 CNPJ Query: `http://localhost:5174/cnpj-query`
- ⚙️ Admin CNPJ: `http://localhost:5174/admin/cnpj`

**Backend API:**
- 📡 Base URL: `http://localhost:3002/api`
- 🏥 Health Check: `http://localhost:3002/api/health` (se implementado)

## Como Iniciar

### 1. Backend
```bash
cd backend
npm run dev
# Server running on http://localhost:3002
```

### 2. Frontend
```bash
cd frontend
npm run dev
# Server running on http://localhost:5174
```

## Alterando as Portas

Se precisar alterar para outras portas no futuro:

### Backend
1. Edite `backend/.env`:
   ```env
   PORT=NOVA_PORTA_BACKEND
   ```

### Frontend
1. Edite `frontend/vite.config.ts`:
   ```typescript
   server: {
     port: NOVA_PORTA_FRONTEND,
   }
   ```

2. Edite `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:NOVA_PORTA_BACKEND/api
   ```

3. Edite `backend/.env`:
   ```env
   FRONTEND_URL=http://localhost:NOVA_PORTA_FRONTEND
   ```

## Verificando Portas em Uso

### macOS/Linux
```bash
# Verificar porta 3002
lsof -i :3002

# Verificar porta 5174
lsof -i :5174

# Matar processo na porta (se necessário)
lsof -ti:3002 | xargs kill -9
```

### Windows
```bash
# Verificar porta 3002
netstat -ano | findstr :3002

# Verificar porta 5174
netstat -ano | findstr :5174
```

## Configuração Google OAuth

**IMPORTANTE**: Ao configurar Google OAuth, use a nova porta do backend nas redirect URIs:

```
http://localhost:3002/api/auth/callback/google
```

Configure em: https://console.cloud.google.com/

## CORS Configuration

O backend está configurado para aceitar requisições do frontend na porta `5174`:

```typescript
// backend/src/index.ts ou similar
app.use(cors({
  origin: 'http://localhost:5174',
  credentials: true
}));
```

---

**Portas Configuradas**: ✅ Backend `3002` | Frontend `5174`
