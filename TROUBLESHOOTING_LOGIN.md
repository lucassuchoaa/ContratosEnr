# 🔧 Troubleshooting - Erro no Login

## ✅ Problema Corrigido

Encontrei e corrigi um erro: **AuthContext estava usando a porta antiga (3001)**.

### Arquivos Atualizados:
1. ✅ `frontend/src/contexts/AuthContext.tsx` - Porta atualizada para 3002
2. ✅ `frontend/src/admin/LoginPage.tsx` - Credenciais corretas exibidas

---

## 🔄 Como Resolver

### 1. Pare e reinicie o frontend

```bash
# No terminal do frontend, pressione Ctrl+C
# Depois inicie novamente:
npm run dev
```

O Vite deve fazer hot reload automático, mas reiniciar garante que as mudanças sejam aplicadas.

### 2. Limpe o localStorage do navegador

O navegador pode ter tokens antigos salvos:

```javascript
// Abra o Console do navegador (F12) e execute:
localStorage.clear()
```

Depois, **recarregue a página** (F5 ou Ctrl+R).

### 3. Verifique se o backend está rodando

```bash
# Teste se o backend responde:
curl http://localhost:3002/api/health
```

Deve retornar:
```json
{"status":"ok","timestamp":"..."}
```

### 4. Verifique se o usuário foi criado

```bash
cd backend
npm run seed:user
```

Deve mostrar:
```
✅ SuperAdmin criado com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 Email: admin@empresa.com
🔑 Senha: admin123
```

---

## 🧪 Teste o Login Manualmente

### Teste 1: Via curl (Backend direto)

```bash
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@empresa.com",
    "password": "admin123"
  }'
```

**Resposta esperada:**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": "...",
    "email": "admin@empresa.com",
    "name": "Super Admin",
    "role": "SuperAdmin"
  }
}
```

**Se der erro:**
- ❌ `"Usuário não encontrado"` → Execute `npm run seed:user`
- ❌ `"Senha inválida"` → Verifique se a senha está correta
- ❌ `Connection refused` → Backend não está rodando

### Teste 2: Via Frontend

1. Acesse: http://localhost:5174/admin/login
2. Use:
   - Email: `admin@empresa.com`
   - Senha: `admin123`
3. Clique em "Entrar"

---

## 🔍 Checklist Completo

### Backend
- [ ] Backend rodando na porta 3002?
  ```bash
  curl http://localhost:3002/api/health
  ```

- [ ] Banco de dados criado?
  ```bash
  cd backend
  npx prisma db push
  ```

- [ ] Roles criadas?
  ```bash
  npm run seed:roles
  ```

- [ ] Usuário SuperAdmin criado?
  ```bash
  npm run seed:user
  ```

- [ ] Endpoint de login funciona?
  ```bash
  curl -X POST http://localhost:3002/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@empresa.com","password":"admin123"}'
  ```

### Frontend
- [ ] Frontend rodando na porta 5174?
  ```bash
  # Verifique no terminal se mostra: http://localhost:5174
  ```

- [ ] Porta correta no código?
  - Arquivo: `frontend/src/contexts/AuthContext.tsx`
  - Deve ter: `http://localhost:3002/api`

- [ ] LocalStorage limpo?
  ```javascript
  // Console do navegador (F12)
  localStorage.clear()
  ```

- [ ] Navegador atualizado?
  - Pressione `Ctrl+Shift+R` (hard reload)

---

## ❗ Erros Comuns e Soluções

### Erro: "Network Error" ou "ERR_CONNECTION_REFUSED"

**Causa**: Backend não está rodando ou porta errada

**Solução**:
```bash
# Verifique se o backend está rodando:
cd backend
npm run dev

# Deve mostrar:
# Server running on http://localhost:3002
```

### Erro: "Usuário não encontrado"

**Causa**: Usuário não foi criado no banco de dados

**Solução**:
```bash
cd backend
npm run seed:user
```

### Erro: "Senha inválida"

**Causa**: Senha incorreta ou usuário criado com senha diferente

**Solução**:
1. Verifique se está usando `admin123` (sem maiúsculas)
2. Ou recrie o usuário:
```bash
cd backend
# Apague o banco e recrie:
rm prisma/dev.db
npm run setup
```

### Erro: "Cannot read properties of undefined (reading 'user')"

**Causa**: AuthContext não está envolvendo a aplicação

**Solução**:
Verifique se `main.tsx` tem o AuthProvider:
```typescript
<AuthProvider>
  <App />
</AuthProvider>
```

### Erro: "CORS" ou "Access-Control-Allow-Origin"

**Causa**: CORS não configurado corretamente no backend

**Solução**:
Verifique se o backend tem CORS configurado para porta 5174:
```typescript
// backend/src/index.ts ou similar
app.use(cors({
  origin: 'http://localhost:5174',
  credentials: true
}));
```

---

## 🛠️ Comandos de Reset Completo

Se nada funcionar, faça um reset completo:

```bash
# 1. Pare todos os servidores (Ctrl+C)

# 2. Backend - Reset completo
cd backend
rm -rf node_modules
rm prisma/dev.db
npm install
npx prisma generate
npx prisma db push
npm run seed:roles
npm run seed:user

# 3. Frontend - Reset completo
cd frontend
rm -rf node_modules
npm install

# 4. Limpe o localStorage do navegador
# Console do navegador (F12):
localStorage.clear()

# 5. Reinicie os servidores
cd backend && npm run dev
cd frontend && npm run dev

# 6. Acesse com navegador em modo anônimo
# http://localhost:5174/admin/login
```

---

## 📊 Verificar Logs

### Backend Logs

Os logs do backend aparecem no terminal onde você rodou `npm run dev`.

Procure por:
- ✅ `Server running on http://localhost:3002`
- ✅ `Database connected`
- ❌ `Erro no login` (se houver)

### Frontend Logs

Abra o Console do navegador (F12) e procure por:
- ❌ Erros vermelhos
- ⚠️ Avisos amarelos
- 🔍 Requisições falhando na aba "Network"

---

## ✅ Teste Bem-Sucedido

Quando o login funcionar, você verá:

1. **No Console do navegador**: Sem erros
2. **URL muda para**: `http://localhost:5174/admin/dashboard`
3. **LocalStorage tem**: Tokens salvos
   ```javascript
   localStorage.getItem('@ContractApp:token') // deve retornar um token
   ```

---

**Ainda com problemas?** Verifique se:
1. ✅ Backend rodando em 3002
2. ✅ Frontend rodando em 5174
3. ✅ Usuário criado com `npm run seed:user`
4. ✅ LocalStorage limpo
5. ✅ Navegador atualizado (Ctrl+Shift+R)
