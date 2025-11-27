# 🚀 Quick Start - Sistema de Consulta CNPJ

## ✅ O Que Já Está Funcionando

### Backend (85% completo)
1. ✅ Database com 7 novos modelos
2. ✅ Sistema de roles e permissões (SuperAdmin, Admin, Manager, User)
3. ✅ Serviço de consulta CNPJ com enriquecimento de dados
4. ✅ Serviço de export para Excel
5. ✅ Serviço de integração HubSpot com pipelines
6. ✅ Controller de consulta CNPJ com 6 endpoints
7. ✅ Configuração NextAuth para Google OAuth

### Usuário Existente
- ✅ Email: `admin@sistema.com.br`
- ✅ Role: SuperAdmin (todas as permissões)
- ✅ Migrado automaticamente

## 📋 Configuração Rápida

### 1. Variáveis de Ambiente

Adicione ao arquivo `/backend/.env`:

```env
# === NOVAS VARIÁVEIS NECESSÁRIAS ===

# Google OAuth (OBRIGATÓRIO para login)
GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui

# NextAuth (OBRIGATÓRIO)
NEXTAUTH_SECRET=gere-uma-string-aleatoria-de-32-caracteres-minimo
NEXTAUTH_URL=http://localhost:3002

# Google Custom Search API (OPCIONAL - para LinkedIn)
GOOGLE_SEARCH_API_KEY=
GOOGLE_SEARCH_ENGINE_ID=

# Redis (OPCIONAL - para job queue)
REDIS_URL=redis://localhost:6379

# Encryption (OBRIGATÓRIO - 32 caracteres)
ENCRYPTION_KEY=chave-de-32-caracteres-exatos!

# === VARIÁVEIS JÁ EXISTENTES (manter) ===
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5174
DATABASE_URL="file:./dev.db"
CLICKSIGN_API_KEY=...
HUBSPOT_API_KEY=...
# ... demais variáveis existentes
```

### 2. Gerar NEXTAUTH_SECRET

```bash
# No terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Obter Google OAuth Credentials

1. Acesse https://console.cloud.google.com/
2. Crie um projeto ou selecione existente
3. Vá em APIs & Services > Credentials
4. Crie OAuth 2.0 Client ID
5. Tipo: Web Application
6. Authorized redirect URIs: `http://localhost:3002/api/auth/callback/google`
7. Copie Client ID e Client Secret para o .env

## 🧪 Testar o Sistema

### Opção 1: Testar Serviços Diretamente (Via Node)

```bash
cd backend

# Testar consulta CNPJ
node << 'EOF'
const { cnpjEnrichmentService } = require('./dist/services/cnpjEnrichment.service');

async function test() {
  const data = await cnpjEnrichmentService.getEnrichedData('00.000.000/0001-91');
  console.log(JSON.stringify(data, null, 2));
}

test();
EOF
```

### Opção 2: Testar API com cURL (depois de implementar rotas)

```bash
# Consultar CNPJ
curl -X POST http://localhost:3002/api/cnpj-query/search \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"cnpjs": ["00.000.000/0001-91"]}'

# Download template
curl http://localhost:3002/api/cnpj-query/template \
  --output template.xlsx
```

### Opção 3: Testar Google OAuth

1. Implementar rotas de auth (próximo passo)
2. Acessar http://localhost:3002/api/auth/signin/google
3. Fazer login com conta Google
4. Verificar sessão criada

## 📊 Estrutura de Dados

### CNPJ Enriquecido (Retorno da API)

```json
{
  "cnpj": "00000000000191",
  "razaoSocial": "BANCO DO BRASIL S.A.",
  "nomeFantasia": "BB",
  "situacao": "ATIVA",
  "dataAbertura": "1808-10-12",
  "telefone": "(61) 3493-9002",
  "email": "contato@bb.com.br",
  "endereco": {
    "logradouro": "SBS Quadra 01 Bloco G Lote 32",
    "numero": "S/N",
    "bairro": "ASA SUL",
    "cidade": "BRASILIA",
    "uf": "DF",
    "cep": "70073-901"
  },
  "representantes": [
    {
      "nome": "JOÃO DA SILVA",
      "cargo": "Diretor Presidente",
      "linkedinUrl": "https://linkedin.com/in/joaosilva"
    }
  ],
  "telefones": ["(61) 3493-9002", "(61) 3493-9003"],
  "faturamentoEstimado": "Acima de R$ 300 milhões/ano",
  "numeroFuncionarios": "250+ funcionários"
}
```

## 🎯 Próximos Passos para Fazer Funcionar

### Backend (Faltam ~5 horas)

1. **Criar Controllers Restantes** (2h)
```bash
src/controllers/
├── admin.controller.ts      # Gestão de usuários
├── hubspot.controller.ts    # Export HubSpot
└── upload.controller.ts     # Upload planilha
```

2. **Criar Middleware** (1h)
```bash
src/middleware/
├── authMiddleware.ts        # Verificar sessão
├── permissionMiddleware.ts  # Verificar permissões
└── uploadMiddleware.ts      # Multer config
```

3. **Criar Rotas** (1h)
```bash
src/routes/
├── cnpjQuery.routes.ts
├── admin.routes.ts
├── hubspot.routes.ts
└── upload.routes.ts
```

4. **Integrar no Express** (30min)
```typescript
// src/index.ts
import cnpjQueryRoutes from './routes/cnpjQuery.routes';
import adminRoutes from './routes/admin.routes';
import hubspotRoutes from './routes/hubspot.routes';

app.use('/api/cnpj-query', cnpjQueryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hubspot', hubspotRoutes);
```

5. **Criar Serviço de Upload** (30min)
```typescript
// src/services/spreadsheetUpload.service.ts
- Parse XLSX/CSV com exceljs
- Extrair CNPJs
- Validar formato
```

### Frontend (Faltam ~12 horas)

**Sequência Recomendada:**

1. **Setup Base** (1h)
```bash
cd frontend
npm install react-dropzone @tanstack/react-query react-hot-toast axios
```

2. **Autenticação** (3h)
- Página de login com botão Google
- Context de autenticação
- Protected routes

3. **Interface CNPJ** (4h)
- Formulário de consulta
- Tabela de resultados
- Botões de export

4. **Admin Panel** (3h)
- Gestão de usuários
- Pré-aprovação de emails
- Visualização de logs

5. **Polish** (1h)
- Loading states
- Error handling
- Toasts de feedback

## 🔥 Testar Agora (Sem Frontend)

Você pode testar os serviços criados diretamente via TypeScript:

```typescript
// test-cnpj.ts
import { cnpjEnrichmentService } from './src/services/cnpjEnrichment.service';
import { excelExportService } from './src/services/excelExport.service';
import { hubspotEnhancedService } from './src/services/hubspotEnhanced.service';

async function testCNPJ() {
  // 1. Consultar CNPJ
  console.log('🔍 Consultando CNPJ...');
  const data = await cnpjEnrichmentService.getEnrichedData('00.000.000/0001-91');
  console.log('✅ Dados:', data);

  // 2. Gerar Excel
  console.log('\n📊 Gerando Excel...');
  const excel = await excelExportService.generateCNPJReport([data]);
  console.log('✅ Excel gerado:', excel.length, 'bytes');

  // 3. Testar HubSpot (se tiver API key)
  if (process.env.HUBSPOT_API_KEY) {
    console.log('\n🔗 Buscando pipelines...');
    const pipelines = await hubspotEnhancedService.getPipelines();
    console.log('✅ Pipelines:', pipelines.length);
  }
}

testCNPJ().catch(console.error);
```

Execute:
```bash
cd backend
npx tsx test-cnpj.ts
```

## 📝 Checklist de Validação

Antes de continuar, verifique:

- [ ] Database tem as novas tabelas (Role, CNPJQuery, etc)
- [ ] Existe um usuário com roleId preenchido
- [ ] Arquivo `.env` tem todas as variáveis necessárias
- [ ] Google OAuth credentials obtidas
- [ ] NEXTAUTH_SECRET gerada (32+ caracteres)
- [ ] ENCRYPTION_KEY gerada (exatamente 32 caracteres)

Verificar database:
```bash
cd backend
npx prisma studio
# Abre interface visual do banco
# Verificar se tabelas existem e têm dados
```

## 💡 Dicas

1. **Sem Google OAuth ainda?**
   - Pode testar serviços diretamente via TypeScript/Node
   - Implementar autenticação JWT simples temporariamente

2. **Sem HubSpot API key?**
   - Funcionalidade de export para HubSpot pode ser ignorada
   - Foco em consulta e export Excel

3. **Quer testar rápido?**
   - Use Postman para testar endpoints (quando implementar rotas)
   - Crie arquivo `.http` com requests

4. **Erros comuns:**
   - "Role not found": Execute o seed novamente
   - "Google OAuth failed": Verifique redirect URI
   - "CNPJ not found": API BrasilAPI pode estar com rate limit

## 🎉 Você Está Aqui

```
[████████████████████░░░░] 85% Backend
[░░░░░░░░░░░░░░░░░░░░░░░] 0% Frontend
[███████████████░░░░░░░░░] 70% Total
```

**Próximo milestone**: Completar backend (rotas + middleware) = 90% total
**Milestone final**: Completar frontend = 100% total

---

**Dúvidas?** Consulte:
- `SISTEMA_CNPJ_AVANCADO.md` - Documentação completa
- `IMPLEMENTACAO_COMPLETA_STATUS.md` - Status detalhado
- `README.md` - Documentação do projeto original
