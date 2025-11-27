# Sistema de Gestão de Contratos

Sistema completo para geração, assinatura digital e gestão de contratos com integração à Receita Federal (BrasilAPI), ClickSign e HubSpot.

## 🚀 Funcionalidades

- ✅ **Consulta CNPJ** - Busca automática de dados na Receita Federal via BrasilAPI
- ✅ **Formulário Inteligente** - Preenchimento automático com validação de dados
- ✅ **Representantes Legais** - Suporte para até 2 representantes por contrato
- ✅ **Geração de Contratos** - Criação automática de PDFs personalizados
- ✅ **Assinatura Digital** - Integração completa com ClickSign API v3
- ✅ **Integração HubSpot** - Envio automático de contratos assinados para CRM
- ✅ **Webhooks** - Processamento automático de eventos de assinatura
- ✅ **Gestão de Status** - Acompanhamento completo do ciclo de vida dos contratos

## 📋 Pré-requisitos

- Node.js 18+
- npm ou yarn
- Conta no [ClickSign](https://www.clicksign.com/)
- Conta no [HubSpot](https://www.hubspot.com/)
- (Opcional) PostgreSQL para produção

## 🏗️ Arquitetura

```
/LandingContractSP
├── /backend          # API Node.js/Express + TypeScript
│   ├── /src
│   │   ├── /controllers    # Controladores de rotas
│   │   ├── /services       # Lógica de negócio e integrações
│   │   ├── /models         # Modelos Prisma
│   │   ├── /routes         # Definição de rotas
│   │   ├── /middleware     # Middleware Express
│   │   ├── /utils          # Utilitários e validadores
│   │   ├── /config         # Configurações
│   │   └── index.ts        # Entry point
│   ├── /prisma
│   │   └── schema.prisma   # Schema do banco de dados
│   └── package.json
│
├── /frontend         # React + TypeScript + Vite
│   ├── /src
│   │   ├── /components     # Componentes React
│   │   ├── /services       # Chamadas à API
│   │   ├── /styles         # Estilos TailwindCSS
│   │   ├── App.tsx         # Componente principal
│   │   └── main.tsx        # Entry point
│   └── package.json
│
└── /shared           # Types compartilhados
    └── /types
        └── index.ts
```

## 🔧 Instalação

### 1. Clone o repositório

```bash
git clone <repository-url>
cd LandingContractSP
```

### 2. Configurar Backend

```bash
cd backend
npm install
```

Copie o arquivo `.env.example` para `.env` e configure as variáveis:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:

```env
# Server Configuration
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5174

# Database
DATABASE_URL="file:./dev.db"

# ClickSign API v3
CLICKSIGN_API_KEY=sua_chave_api_clicksign
CLICKSIGN_BASE_URL=https://api.clicksign.com/v3
CLICKSIGN_WEBHOOK_SECRET=seu_secret_webhook

# HubSpot API
HUBSPOT_API_KEY=sua_chave_api_hubspot
HUBSPOT_BASE_URL=https://api.hubapi.com

# BrasilAPI (Receita Federal)
BRASILAPI_BASE_URL=https://brasilapi.com.br/api
```

Inicialize o banco de dados:

```bash
npx prisma generate
npx prisma migrate dev
```

### 3. Configurar Frontend

```bash
cd ../frontend
npm install
```

## 🚀 Executar o Projeto

### Desenvolvimento

Em dois terminais separados:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Acesse:
- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:3002/api

### Produção

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 📡 API Endpoints

### Company Routes

```
GET  /api/company/search/:cnpj
```
Busca dados da empresa na Receita Federal.

**Exemplo:**
```bash
curl http://localhost:3002/api/company/search/00000000000191
```

### Contract Routes

```
POST /api/contracts
```
Cria um novo contrato.

**Body:**
```json
{
  "company": { /* CompanyData */ },
  "representatives": [ /* RepresentativeData[] */ ],
  "contractDetails": { /* ContractData */ }
}
```

```
GET  /api/contracts
```
Lista todos os contratos.

```
GET  /api/contracts/:id
```
Busca contrato por ID.

```
POST /api/contracts/send-clicksign
```
Envia contratos para assinatura via ClickSign.

**Body:**
```json
{
  "contractIds": ["contract-id-1", "contract-id-2"],
  "customMessage": "Mensagem opcional"
}
```

### Webhook Routes

```
POST /api/webhooks/clicksign
```
Recebe notificações do ClickSign sobre assinaturas concluídas.

## 🔐 Configuração de Webhooks

### ClickSign

1. Acesse o painel do ClickSign
2. Vá em **Configurações > Webhooks**
3. Adicione a URL: `https://seu-dominio.com/api/webhooks/clicksign`
4. Selecione os eventos:
   - `document.signed`
   - `close`
5. Configure o secret no `.env`

## 🗄️ Banco de Dados

O projeto usa **Prisma ORM** com SQLite por padrão (desenvolvimento).

### Modelos Principais

- **Company** - Dados das empresas
- **Representative** - Representantes legais
- **Contract** - Contratos gerados
- **IntegrationLog** - Logs de integrações

### Migrar para PostgreSQL (Produção)

1. Edite `backend/prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Atualize `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/contracts_db"
```

3. Execute as migrações:

```bash
npx prisma migrate dev
```

## 🎨 Frontend - Fluxo de Usuário

1. **Busca CNPJ** - Digite o CNPJ e busque os dados
2. **Confirmar Dados** - Revise e edite o email da empresa
3. **Representantes** - Adicione 1 ou 2 representantes legais
4. **Detalhes do Contrato** - Preencha informações do contrato
5. **Preview e Envio** - Revise e envie para assinatura
6. **Sucesso** - Receba os links de assinatura

## 🔌 Integrações

### BrasilAPI (Receita Federal)

- **Endpoint**: `https://brasilapi.com.br/api/cnpj/v1/{cnpj}`
- **Autenticação**: Não requerida
- **Rate Limit**: Razoável para uso moderado
- **Documentação**: https://brasilapi.com.br/docs

### ClickSign API v3

- **Base URL**: `https://api.clicksign.com/v3`
- **Autenticação**: Bearer Token
- **Documentação**: https://developers.clicksign.com/
- **Principais Endpoints**:
  - POST `/documents` - Upload de documentos
  - POST `/signers` - Criar signatários
  - POST `/lists` - Criar lista de assinatura
  - GET `/documents/{key}/download` - Download documento assinado

### HubSpot API v3

- **Base URL**: `https://api.hubapi.com`
- **Autenticação**: API Key ou OAuth 2.0
- **Documentação**: https://developers.hubspot.com/
- **Principais Endpoints**:
  - POST `/crm/v3/objects/deals/search` - Buscar deals
  - POST `/files/v3/files` - Upload de arquivos
  - PATCH `/crm/v3/objects/deals/{id}` - Atualizar deal

**⚠️ Nota Importante - Campo CNPJ no HubSpot:**

Para que a busca de deals por CNPJ funcione, você precisa criar um campo customizado no HubSpot:

1. Acesse HubSpot > Settings > Properties
2. Crie uma nova propriedade em **Deals**:
   - **Name**: CNPJ
   - **Internal name**: `cnpj`
   - **Type**: Single-line text
3. Configure a propriedade para aceitar exatamente 14 dígitos

## 🧪 Testes

### Testar Consulta CNPJ

```bash
# CNPJ de teste (Receita Federal)
curl http://localhost:3002/api/company/search/00000000000191
```

### Testar Fluxo Completo

1. Acesse http://localhost:5174
2. Digite um CNPJ válido (ex: 00.000.000/0001-91)
3. Preencha todos os formulários
4. Gere o contrato
5. Envie para o ClickSign
6. Verifique os logs no backend

## 📝 Validações

### CNPJ
- Formato: `XX.XXX.XXX/XXXX-XX`
- Validação de dígitos verificadores
- 14 dígitos numéricos

### CPF
- Formato: `XXX.XXX.XXX-XX`
- Validação de dígitos verificadores
- 11 dígitos numéricos

### Email
- RFC 5322 compliant
- Formato: `user@domain.com`

## 🛡️ Segurança

- ✅ Helmet.js para headers de segurança
- ✅ CORS configurado para frontend específico
- ✅ Rate limiting (100 req/min por IP)
- ✅ Validação de inputs com Joi
- ✅ Sanitização de dados
- ✅ Logs estruturados com Winston
- ✅ Webhook signature validation (ClickSign)
- ✅ HTTPS recomendado em produção

## 🐛 Troubleshooting

### Erro ao buscar CNPJ

```
Erro: CNPJ não encontrado na base de dados da Receita Federal
```

**Solução**: Verifique se o CNPJ está correto e ativo na Receita Federal.

### Erro ao enviar para ClickSign

```
Erro: Erro ao fazer upload do documento para ClickSign
```

**Soluções**:
1. Verifique se a API Key do ClickSign está correta no `.env`
2. Confirme que o arquivo PDF foi gerado corretamente
3. Verifique os logs em `backend/logs/error.log`

### Erro na integração com HubSpot

```
Erro: Deal não encontrado no HubSpot
```

**Soluções**:
1. Confirme que o campo customizado `cnpj` existe no HubSpot
2. Verifique se existe um deal com o CNPJ cadastrado
3. Valide a API Key do HubSpot

### Banco de dados não inicializa

```bash
# Resetar banco de dados (DESENVOLVIMENTO APENAS)
cd backend
rm -rf prisma/dev.db*
npx prisma migrate dev
```

## 📊 Logs

Os logs são salvos em `backend/logs/`:
- `combined.log` - Todos os logs
- `error.log` - Apenas erros

**Ver logs em tempo real:**
```bash
cd backend
tail -f logs/combined.log
```

## 🚢 Deploy

### Backend (Node.js)

Recomendações:
- **Heroku**, **Railway**, **Render**, **AWS EC2**
- Configure variáveis de ambiente
- Use PostgreSQL em produção
- Configure webhook URL do ClickSign

### Frontend (React)

Recomendações:
- **Vercel**, **Netlify**, **AWS S3 + CloudFront**
- Configure variável `VITE_API_URL` se necessário
- Build: `npm run build`

### Variáveis de Ambiente em Produção

Não esqueça de configurar:
- `NODE_ENV=production`
- `DATABASE_URL` (PostgreSQL)
- `CLICKSIGN_API_KEY`
- `HUBSPOT_API_KEY`
- `FRONTEND_URL` (URL do frontend em produção)
- `CLICKSIGN_WEBHOOK_SECRET`

## 📄 Licença

MIT

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📧 Suporte

Para dúvidas e suporte, abra uma issue no repositório.

---

**Desenvolvido com ❤️ usando React, Node.js, TypeScript e integrações poderosas**
