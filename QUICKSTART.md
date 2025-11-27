# 🚀 Guia de Início Rápido

Comece a usar o Sistema de Gestão de Contratos em 5 minutos!

## ⚡ Setup Rápido

### 1. Instalar Dependências

```bash
# Backend
cd backend
npm install

# Frontend (em outro terminal)
cd frontend
npm install
```

### 2. Configurar Variáveis de Ambiente

```bash
# Backend
cd backend
cp .env.example .env
```

Edite o arquivo `backend/.env`:

```env
# Mínimo necessário para rodar localmente
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5174
DATABASE_URL="file:./dev.db"

# APIs externas (configurar depois)
CLICKSIGN_API_KEY=sua_chave_aqui
HUBSPOT_API_KEY=sua_chave_aqui
```

### 3. Inicializar Banco de Dados

```bash
cd backend
npx prisma generate
npx prisma migrate dev
```

### 4. Iniciar Servidores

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

### 5. Acessar Aplicação

Abra seu navegador em: **http://localhost:5174**

## 🎯 Primeiro Uso (Sem APIs Externas)

Você pode testar o sistema mesmo sem configurar ClickSign e HubSpot:

1. **Buscar CNPJ**: Digite qualquer CNPJ válido (ex: `00.000.000/0001-91`)
   - A consulta à Receita Federal funciona via BrasilAPI (gratuita)
   - ✅ Funciona sem configuração

2. **Preencher Formulários**: Complete os dados
   - ✅ Funciona sem configuração

3. **Gerar Contrato**: O PDF será gerado localmente
   - ✅ Funciona sem configuração

4. **Enviar para ClickSign**: Requer API Key do ClickSign
   - ❌ Precisa configurar `CLICKSIGN_API_KEY`

5. **Integração HubSpot**: Requer API Key do HubSpot
   - ❌ Precisa configurar `HUBSPOT_API_KEY`

## 🔑 Obter API Keys

### ClickSign

1. Acesse https://app.clicksign.com/
2. Crie uma conta (teste grátis disponível)
3. Vá em **Configurações > Integrações > API**
4. Copie sua **API Key**
5. Cole no `.env` como `CLICKSIGN_API_KEY`

### HubSpot

1. Acesse https://www.hubspot.com/
2. Crie uma conta (plano gratuito disponível)
3. Vá em **Settings > Integrations > API Key**
4. Crie uma **Private App** ou use API Key
5. Cole no `.env` como `HUBSPOT_API_KEY`

**Importante**: Crie um campo customizado `cnpj` nos Deals do HubSpot.

## 📋 CNPJs para Teste

Use estes CNPJs reais para testar a busca:

- `00.000.000/0001-91` - Banco do Brasil
- `33.000.167/0001-01` - Petrobras
- `60.701.190/0001-04` - Caixa Econômica Federal
- `33.683.111/0001-07` - Magazine Luiza

## 🛠️ Comandos Úteis

### Backend

```bash
# Desenvolvimento
npm run dev

# Build produção
npm run build

# Iniciar produção
npm start

# Prisma Studio (GUI do banco)
npx prisma studio

# Ver logs
tail -f logs/combined.log
```

### Frontend

```bash
# Desenvolvimento
npm run dev

# Build produção
npm run build

# Preview produção
npm run preview
```

## 🔍 Testar API Diretamente

### Buscar CNPJ

```bash
curl http://localhost:3002/api/company/search/00000000000191
```

### Health Check

```bash
curl http://localhost:3002/api/health
```

## 📁 Estrutura de Arquivos Importantes

```
LandingContractSP/
├── backend/
│   ├── .env                 # ← Configure aqui
│   ├── prisma/
│   │   └── schema.prisma    # Modelos do banco
│   ├── src/
│   │   ├── index.ts         # Entry point
│   │   ├── services/        # Lógica das APIs
│   │   └── controllers/     # Rotas
│   └── logs/                # Logs da aplicação
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Componente principal
│   │   ├── components/      # Componentes React
│   │   └── services/api.ts  # Cliente API
│   └── index.html
│
└── README.md                # Documentação completa
```

## 🐛 Problemas Comuns

### Erro: "Cannot find module prisma"

```bash
cd backend
npm install
npx prisma generate
```

### Erro: "Port 3001 already in use"

Mude a porta no `backend/.env`:
```env
PORT=3002
```

### Erro: "CNPJ não encontrado"

- Verifique se o CNPJ existe e está ativo
- Teste com um dos CNPJs de exemplo acima
- Verifique sua conexão com a internet (BrasilAPI)

### Frontend não conecta ao Backend

Verifique:
1. Backend está rodando? (`http://localhost:3002/api/health`)
2. CORS configurado? (Já está configurado por padrão)
3. Proxy do Vite configurado? (Já está em `vite.config.ts`)

## 📚 Próximos Passos

1. ✅ Rode o sistema localmente
2. ✅ Teste a busca de CNPJ
3. ✅ Gere seu primeiro contrato
4. 🔑 Configure as API Keys do ClickSign e HubSpot
5. 🚀 Teste o fluxo completo de assinatura
6. 📖 Leia a [documentação completa](README.md)
7. 🔌 Configure os [webhooks do ClickSign](README.md#-configuração-de-webhooks)

## 💡 Dicas

- Use **Prisma Studio** para visualizar o banco de dados:
  ```bash
  cd backend
  npx prisma studio
  ```

- Veja os contratos gerados em:
  ```bash
  ls backend/contracts/
  ```

- Monitore logs em tempo real:
  ```bash
  cd backend
  tail -f logs/combined.log
  ```

## 📞 Precisa de Ajuda?

- 📖 [Documentação Completa](README.md)
- 🔍 [Exemplos de API](API_EXAMPLES.md)
- 🐛 [Abra uma Issue](https://github.com/seu-repo/issues)

---

**Pronto! Agora você está apto a usar o sistema** 🎉
