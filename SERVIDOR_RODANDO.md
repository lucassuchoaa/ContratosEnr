# ✅ Servidores Rodando!

## 🚀 Sistema Está no Ar

Seu sistema de gestão de contratos está rodando localmente!

### 🌐 URLs de Acesso

**Frontend (Interface do Usuário):**
- URL: http://localhost:5174
- Status: ✅ Rodando

**Backend API:**
- URL: http://localhost:3002
- Health Check: http://localhost:3002/api/health
- Status: ✅ Rodando

### 📊 Status dos Serviços

```bash
✅ Backend API - Porta 3001
✅ Frontend React - Porta 5173
✅ Banco de Dados SQLite - Configurado
```

## 🎯 Como Usar

### 1. Acesse a Interface

Abra seu navegador em: **http://localhost:5174**

### 2. Fluxo de Teste

1. **Digite um CNPJ válido** (exemplo: `00.000.000/0001-91`)
2. **Buscar Dados** - O sistema consultará a Receita Federal
3. **Confirmar Dados** - Revise o email da empresa
4. **Adicionar Representantes** - 1 ou 2 representantes legais
5. **Detalhes do Contrato** - Preencha as informações
6. **Gerar Contrato** - PDF será criado automaticamente
7. **Visualizar** - Veja o contrato gerado

### 3. CNPJs para Teste

Use estes CNPJs reais da Receita Federal:

- `00.000.000/0001-91` - Banco do Brasil
- `33.000.167/0001-01` - Petrobras
- `60.701.190/0001-04` - Caixa Econômica Federal
- `33.683.111/0001-07` - Magazine Luiza

## ⚠️ Recursos Disponíveis (Sem API Keys)

### ✅ Funciona Agora:
- Busca de CNPJ na Receita Federal (BrasilAPI)
- Preenchimento automático de formulários
- Validação de dados (CNPJ, CPF, Email)
- Geração de contratos em PDF
- Interface completa

### ❌ Requer Configuração:
- Envio para ClickSign (precisa de API key)
- Integração com HubSpot (precisa de API key)
- Webhooks de assinatura

## 🔑 Configurar APIs Externas (Opcional)

Para habilitar assinatura digital e integração CRM:

### ClickSign
1. Acesse https://app.clicksign.com/
2. Crie conta (teste grátis disponível)
3. Copie sua API Key
4. Edite `backend/.env`:
   ```env
   CLICKSIGN_API_KEY=sua_chave_aqui
   ```

### HubSpot
1. Acesse https://www.hubspot.com/
2. Crie conta (plano gratuito disponível)
3. Copie sua API Key
4. Edite `backend/.env`:
   ```env
   HUBSPOT_API_KEY=sua_chave_aqui
   ```

**Importante**: Após alterar o `.env`, reinicie o backend.

## 📁 Arquivos Gerados

Os contratos são salvos em:
```
backend/contracts/
```

Para visualizar:
```bash
cd backend
ls -la contracts/
```

## 🔍 Logs em Tempo Real

### Ver logs do backend:
```bash
tail -f /tmp/backend.log
```

### Ver logs do frontend:
```bash
tail -f /tmp/frontend.log
```

## 🛑 Parar os Servidores

Para parar os servidores:

```bash
# Parar backend
pkill -f "tsx watch"

# Parar frontend
pkill -f "vite"
```

## 🔄 Reiniciar Servidores

### Backend:
```bash
cd /Users/lucasuchoa/LandingContractSP/backend
npm run dev
```

### Frontend:
```bash
cd /Users/lucasuchoa/LandingContractSP/frontend
npm run dev
```

## 📊 Visualizar Banco de Dados

Abra o Prisma Studio para ver os dados:

```bash
cd /Users/lucasuchoa/LandingContractSP/backend
npx prisma studio
```

Isso abrirá uma interface web em http://localhost:5555

## 🧪 Testar API Diretamente

### Buscar CNPJ:
```bash
curl http://localhost:3002/api/company/search/00000000000191 | jq
```

### Listar Contratos:
```bash
curl http://localhost:3002/api/contracts | jq
```

### Health Check:
```bash
curl http://localhost:3002/api/health | jq
```

## 📱 Testar no Navegador

**Passo a Passo Completo:**

1. Abra: http://localhost:5174
2. Digite CNPJ: `00.000.000/0001-91`
3. Clique em "Buscar"
4. Aguarde carregar os dados da Receita Federal
5. Adicione um email: `teste@bancodoBrasil.com.br`
6. Clique em "Confirmar Dados"
7. Preencha Representante:
   - Nome: `João da Silva`
   - CPF: `123.456.789-01`
   - Email: `joao@teste.com`
   - Cargo: `Diretor`
8. Clique em "Continuar"
9. Preencha Detalhes do Contrato:
   - Tipo: `Saúde - Empresarial`
   - Vidas Potenciais: `100`
   - Vidas Prometidas: `50`
   - Cashback: `R$ 10.000,00`
10. Clique em "Gerar Contrato"
11. ✅ Contrato gerado com sucesso!

## 🎨 Interface

A interface tem:
- ✅ Design moderno com TailwindCSS
- ✅ Wizard com 5 etapas
- ✅ Validação em tempo real
- ✅ Formatação automática de CNPJ/CPF
- ✅ Mensagens de erro claras
- ✅ Responsivo (mobile e desktop)

## 📚 Documentação

- **README.md** - Documentação completa
- **QUICKSTART.md** - Guia de início rápido
- **API_EXAMPLES.md** - Exemplos de uso da API

## 💡 Dicas

1. **Primeira vez?** Teste apenas a busca de CNPJ
2. **Quer testar tudo?** Configure as API keys
3. **Problemas?** Veja os logs em `/tmp/backend.log`
4. **Mudou o código?** Os servidores recarregam automaticamente

## 🆘 Suporte

Se algo não funcionar:

1. Verifique se ambos servidores estão rodando
2. Veja os logs para erros
3. Confira o arquivo `.env`
4. Reinicie os servidores

---

**🎉 Pronto para usar! Acesse http://localhost:5174**
