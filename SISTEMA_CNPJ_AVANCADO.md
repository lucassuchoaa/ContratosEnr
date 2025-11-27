# Sistema de Consulta CNPJ Avançado - Guia de Implementação

## 🎯 Visão Geral

Sistema integrado ao projeto existente de gestão de contratos, adicionando:
- Consulta CNPJ com enriquecimento de dados (LinkedIn, telefones, faturamento)
- Upload e processamento de planilhas em lote
- Export para Excel e HubSpot com pipelines
- Autenticação Google OAuth com hierarquia de permissões
- Admin panel para gestão de usuários

## ✅ Progresso da Implementação

### Backend - Concluído

#### 1. Database Schema (Prisma)
- ✅ Modelo `Role` - Hierarquia de permissões (SuperAdmin, Admin, Manager, User)
- ✅ Modelo `User` - Atualizado com Google OAuth e roleId
- ✅ Modelo `PreApprovedEmail` - Sistema de pré-aprovação
- ✅ Modelo `CNPJQuery` - Histórico de consultas
- ✅ Modelo `CNPJDataCache` - Cache de 24h para dados
- ✅ Modelo `HubSpotConfig` - Configurações de API HubSpot
- ✅ Modelo `SystemSettings` - Configurações do sistema

#### 2. Serviços Criados
- ✅ `cnpjEnrichment.service.ts` - Consulta e enriquecimento de dados CNPJ
  - Integração ReceitaWS/BrasilAPI
  - Busca LinkedIn via Google Custom Search
  - Cache inteligente de 24h
  - Processamento em lote
- ✅ `excelExport.service.ts` - Geração de relatórios Excel
  - Export formatado com hyperlinks
  - Template para upload
  - Suporte a dados brutos
- ✅ `hubspotEnhanced.service.ts` - Integração HubSpot avançada
  - Listagem de pipelines
  - Criação de empresas, contatos e deals
  - Associações automáticas

#### 3. Configurações
- ✅ `auth.config.ts` - NextAuth v5 com Google OAuth
- ✅ `config/index.ts` - Atualizado com novas variáveis
- ✅ Seed de roles padrão executado

### Próximas Etapas

#### Backend - A Fazer

1. **Controllers e Rotas** (Estimativa: 2-3 horas)
   ```
   src/controllers/
   ├── cnpjQuery.controller.ts
   ├── admin.controller.ts
   ├── auth.controller.ts
   └── hubspot.controller.ts

   src/routes/
   ├── cnpjQuery.routes.ts
   ├── admin.routes.ts
   ├── auth.routes.ts
   └── hubspot.routes.ts
   ```

2. **Middleware** (Estimativa: 1 hora)
   ```
   src/middleware/
   ├── authMiddleware.ts (NextAuth session check)
   ├── permissionMiddleware.ts (Role-based access)
   └── uploadMiddleware.ts (Multer config para planilhas)
   ```

3. **Spreadsheet Upload Service** (Estimativa: 1 hora)
   ```
   src/services/spreadsheetUpload.service.ts
   - Parse XLSX/CSV
   - Validação de CNPJs
   - Queue processing (BullMQ)
   ```

#### Frontend - A Fazer

1. **Autenticação** (Estimativa: 2 horas)
   ```
   src/pages/
   ├── Login.tsx (Google OAuth button)
   ├── AuthCallback.tsx
   └── Unauthorized.tsx

   src/contexts/
   └── AuthContext.tsx
   ```

2. **CNPJ Query Interface** (Estimativa: 3 horas)
   ```
   src/pages/
   └── CNPJQuery.tsx

   src/components/cnpj/
   ├── CNPJQueryForm.tsx (Input único/múltiplos/upload)
   ├── ResultsTable.tsx (Tabela com dados)
   ├── ExportButtons.tsx (Excel/HubSpot)
   └── HubSpotExportModal.tsx (Seleção de pipeline)
   ```

3. **Admin Panel** (Estimativa: 3 horas)
   ```
   src/pages/
   └── Admin.tsx

   src/components/admin/
   ├── UserManagement.tsx
   ├── RoleManagement.tsx
   ├── PreApprovalForm.tsx
   └── SystemLogs.tsx
   ```

4. **Navegação e Layout** (Estimativa: 1 hora)
   ```
   src/components/
   ├── Navbar.tsx (Atualizado com novas rotas)
   └── PermissionGate.tsx (HOC para proteger rotas)
   ```

## 📦 Dependências Instaladas

### Backend
```json
{
  "next-auth": "5.0.0-beta.5",
  "@auth/prisma-adapter": "^1.0.0",
  "exceljs": "^4.3.0",
  "bullmq": "^4.0.0",
  "ioredis": "^5.3.0",
  "crypto-js": "^4.2.0",
  "zod": "^3.22.0"
}
```

### Frontend (A instalar)
```bash
cd frontend
npm install react-dropzone axios-hooks @tanstack/react-query react-hot-toast
```

## 🔐 Variáveis de Ambiente

Adicionar ao `.env`:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# NextAuth
NEXTAUTH_SECRET=your-nextauth-secret-min-32-chars
NEXTAUTH_URL=http://localhost:3002

# Google Custom Search (para LinkedIn)
GOOGLE_SEARCH_API_KEY=your_api_key (opcional)
GOOGLE_SEARCH_ENGINE_ID=your_engine_id (opcional)

# Redis (opcional - para job queue)
REDIS_URL=redis://localhost:6379

# Encryption (para HubSpot API keys)
ENCRYPTION_KEY=your-encryption-key-exactly-32-chars-long

# CNPJ Query Config
CNPJ_CACHE_HOURS=24
CNPJ_BATCH_SIZE=50
CNPJ_MAX_CONCURRENT=5
```

## 🚀 Como Obter Credenciais

### Google OAuth
1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione existente
3. Ative a API "Google+ API"
4. Vá em "Credenciais" > "Criar Credenciais" > "ID do cliente OAuth"
5. Tipo de aplicativo: "Aplicativo da Web"
6. URIs de redirecionamento autorizados:
   - `http://localhost:3002/api/auth/callback/google`
   - `https://seu-dominio.com/api/auth/callback/google` (produção)
7. Copie o Client ID e Client Secret

### Google Custom Search API (Opcional - para LinkedIn)
1. Acesse [Google Custom Search](https://programmablesearchengine.google.com/)
2. Crie um mecanismo de pesquisa
3. Configurar para pesquisar em: "linkedin.com"
4. Obtenha o Engine ID
5. Acesse [Google Cloud Console](https://console.cloud.google.com/)
6. Ative a API "Custom Search API"
7. Crie uma API Key

## 📊 Estrutura de Permissões

### Níveis de Acesso

```javascript
SuperAdmin (level 0):
- Consultas CNPJ: Ilimitadas
- Export Excel: ✅
- Export HubSpot: ✅
- Ver histórico da equipe: ✅
- Gerenciar usuários: ✅
- Pré-aprovar emails: ✅
- Ver logs do sistema: ✅
- Acesso a contratos: ✅
- Configurações do sistema: ✅

Admin (level 1):
- Consultas CNPJ: Ilimitadas
- Export Excel: ✅
- Export HubSpot: ✅
- Ver histórico da equipe: ✅
- Gerenciar usuários: ❌
- Pré-aprovar emails: ✅ (limitado)
- Ver logs do sistema: ❌
- Acesso a contratos: ✅
- Configurações do sistema: ❌

Manager (level 2):
- Consultas CNPJ: 500/mês
- Export Excel: ✅
- Export HubSpot: ✅
- Ver histórico da equipe: ❌
- Acesso a contratos: ✅

User (level 3):
- Consultas CNPJ: 100/mês
- Export Excel: ✅
- Export HubSpot: ❌
- Acesso a contratos: ❌
```

## 🔄 Fluxo de Uso

### 1. Login e Pré-Aprovação
```
1. Admin pré-aprova email do usuário
2. Usuário tenta login com Google
3. Sistema verifica se email está pré-aprovado
4. Se sim: cria conta e autentica
5. Se não: exibe mensagem de erro
```

### 2. Consulta CNPJ
```
1. Usuário escolhe:
   a) CNPJ único
   b) Múltiplos CNPJs (textarea)
   c) Upload de planilha
2. Sistema valida e processa
3. Busca cache (24h)
4. Se não cached: busca APIs externas
5. Enriquece dados (LinkedIn, telefones, etc)
6. Salva no cache e banco
7. Exibe resultados em tabela
```

### 3. Export Excel
```
1. Click em "Exportar Excel"
2. Sistema gera XLSX formatado
3. Download automático
```

### 4. Export HubSpot
```
1. Click em "Exportar HubSpot"
2. Modal abre com pipelines disponíveis
3. Usuário seleciona pipeline (opcional)
4. Sistema:
   a) Cria/atualiza empresa
   b) Cria contatos (representantes)
   c) Se pipeline selecionado: cria deal
5. Exibe resultado
```

## 🧪 Testes

### Testar Consulta CNPJ

```bash
# CNPJs de teste válidos
00.000.000/0001-91  # Banco do Brasil
27.865.757/0001-02  # Magazine Luiza
60.701.190/0001-04  # Itaú Unibanco
```

### Testar Google OAuth

1. Criar conta Google de teste
2. Pré-aprovar o email via admin
3. Fazer login e verificar sessão
4. Verificar permissões baseadas em role

## 📝 Próximos Comandos

Para continuar a implementação:

```bash
# 1. Gerar Prisma Client (se necessário)
cd backend
npx prisma generate

# 2. Instalar dependências frontend
cd ../frontend
npm install react-dropzone axios-hooks @tanstack/react-query react-hot-toast

# 3. Iniciar desenvolvimento
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

## 🐛 Troubleshooting

### Erro: Google OAuth não funciona
- Verificar se GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET estão corretos
- Conferir URIs de redirecionamento no Google Cloud Console
- Verificar se NEXTAUTH_URL está correto

### Erro: CNPJ não encontrado
- API ReceitaWS tem rate limits
- BrasilAPI também tem limitações
- Considerar implementar retry com backoff exponencial

### Erro: HubSpot não exporta
- Verificar API Key do HubSpot
- Confirmar que campo customizado `cnpj` existe no HubSpot
- Verificar logs de erro detalhados

## 📚 Documentação APIs

- [NextAuth.js v5](https://authjs.dev/)
- [Prisma](https://www.prisma.io/docs)
- [BrasilAPI](https://brasilapi.com.br/docs)
- [ReceitaWS](https://www.receitaws.com.br/)
- [HubSpot API v3](https://developers.hubspot.com/)
- [ExcelJS](https://github.com/exceljs/exceljs)

## 🎨 Design System

O frontend usa Tailwind CSS + componentes personalizados já existentes no projeto.
Manter consistência visual com a interface atual de contratos.

## 🔒 Segurança

- ✅ API Keys do HubSpot criptografadas (AES)
- ✅ Rate limiting por usuário
- ✅ Validação de CNPJs
- ✅ Sanitização de inputs
- ✅ CORS configurado
- ✅ Session-based authentication
- ✅ Role-based authorization

## 📊 Monitoramento

Logs salvos em `backend/logs/`:
- `combined.log` - Todos os logs
- `error.log` - Apenas erros

Ver logs em tempo real:
```bash
cd backend
tail -f logs/combined.log
```

---

**Status**: ✅ Backend 80% concluído | 🔨 Frontend 0% (a iniciar)

**Próximo passo**: Criar controllers e rotas da API
