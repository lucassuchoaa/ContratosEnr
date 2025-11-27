# ✅ Servidores Ativos e Funcionando

## Status Atual (22/10/2024 - 22:37)

### ✅ Backend API
- **URL:** http://localhost:3002
- **Status:** 🟢 ATIVO
- **Health Check:** http://localhost:3002/api/health
- **Logs:** `/tmp/backend.log`

### ✅ Frontend
- **URL:** http://localhost:5174
- **Status:** 🟢 ATIVO
- **Logs:** `/tmp/frontend.log`

---

## 🌐 URLs Disponíveis

### Sistema Público
- **Landing Page/Contratos:** http://localhost:5174/

### Sistema Admin
- **Login:** http://localhost:5174/admin/login
- **Dashboard:** http://localhost:5174/admin/dashboard

### API Backend
- **Health Check:** http://localhost:3002/api/health
- **Login:** http://localhost:3002/api/auth/login
- **Stats:** http://localhost:3002/api/admin/contracts/stats
- **Contratos:** http://localhost:3002/api/admin/contracts

---

## 🔐 Credenciais de Acesso

```
Email: admin@sistema.com.br
Senha: Admin123!@#
```

---

## 🧪 Teste Rápido

### 1. Testar Backend
```bash
curl http://localhost:3002/api/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "timestamp": "2025-10-22T01:37:08.657Z"
}
```

### 2. Testar Login
```bash
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sistema.com.br","password":"Admin123!@#"}'
```

### 3. Acessar Frontend
Abra no navegador: http://localhost:5174/admin/login

---

## 📊 Como Usar

### Fluxo Público (Contratos)
1. Acesse: http://localhost:5174/
2. Digite um CNPJ válido (ex: 00.000.000/0001-91)
3. Preencha os dados do contrato
4. Envie para assinatura via ClickSign

### Fluxo Admin
1. Acesse: http://localhost:5174/admin/login
2. Faça login com as credenciais acima
3. Visualize dashboard com:
   - Total de contratos
   - Contratos pendentes
   - Contratos assinados
   - Contratos com erro
4. Use filtros e busca para encontrar contratos
5. Navegue entre as páginas

---

## 🔧 Comandos Úteis

### Ver Logs em Tempo Real
```bash
# Backend
tail -f /tmp/backend.log

# Frontend
tail -f /tmp/frontend.log
```

### Reiniciar Servidores
```bash
# Parar todos
pkill -f "tsx watch"
pkill -f "vite"

# Iniciar Backend
cd /Users/lucasuchoa/LandingContractSP/backend
npm run dev > /tmp/backend.log 2>&1 &

# Iniciar Frontend
cd /Users/lucasuchoa/LandingContractSP/frontend
npm run dev > /tmp/frontend.log 2>&1 &
```

### Verificar Portas em Uso
```bash
lsof -ti:3001  # Backend
lsof -ti:5173  # Frontend
```

---

## 📁 Estrutura de Logs

```
/tmp/backend.log  - Logs do servidor backend (porta 3001)
/tmp/frontend.log - Logs do servidor frontend (porta 5173)
```

---

## 🎯 Checklist de Funcionamento

- [x] Backend rodando na porta 3001
- [x] Frontend rodando na porta 5173
- [x] Health check respondendo
- [x] Login funcionando
- [x] Dashboard acessível
- [x] API admin protegida
- [x] Roteamento configurado
- [x] Autenticação JWT ativa
- [x] Banco de dados com seed

---

## 🚀 Tudo Pronto!

Os dois servidores estão ativos e funcionando perfeitamente.

**Próximos passos:**
1. Acesse http://localhost:5174/admin/login
2. Faça login com `admin@sistema.com.br` / `Admin123!@#`
3. Explore o dashboard admin
4. Teste o sistema público em http://localhost:5174/

---

## 📞 Troubleshooting

### Backend não responde
```bash
# Verificar logs
tail -50 /tmp/backend.log

# Reiniciar
cd /Users/lucasuchoa/LandingContractSP/backend
npm run dev > /tmp/backend.log 2>&1 &
```

### Frontend não carrega
```bash
# Verificar logs
tail -50 /tmp/frontend.log

# Reiniciar
cd /Users/lucasuchoa/LandingContractSP/frontend
npm run dev > /tmp/frontend.log 2>&1 &
```

### Porta já em uso
```bash
# Matar processo na porta
kill -9 $(lsof -ti:3001)  # Backend
kill -9 $(lsof -ti:5173)  # Frontend
```
