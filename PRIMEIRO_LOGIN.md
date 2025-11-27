# 🔐 Como Fazer o Primeiro Login

## Opção 1: Criar SuperAdmin com Senha (Mais Rápido)

### 1. Execute o seed do primeiro usuário:

```bash
cd backend
npx tsx prisma/seed-first-user.ts
```

### 2. Credenciais Padrão:

```
📧 Email: admin@empresa.com
🔑 Senha: admin123
```

### 3. Acesse o sistema:

```
http://localhost:5174/admin/login
```

### 4. Faça login:
- Email: `admin@empresa.com`
- Senha: `admin123`

⚠️ **IMPORTANTE**: Altere a senha após o primeiro login!

---

## Opção 2: Personalizar o Primeiro Usuário

### 1. Edite o arquivo de seed:

```bash
nano backend/prisma/seed-first-user.ts
```

### 2. Altere as credenciais (linhas 18-20):

```typescript
const email = 'seu-email@empresa.com'; // ALTERE AQUI
const password = 'sua-senha-segura';    // ALTERE AQUI
const name = 'Seu Nome';
```

### 3. Execute o seed:

```bash
npx tsx prisma/seed-first-user.ts
```

### 4. Use suas credenciais personalizadas para login!

---

## Opção 3: Usar Google OAuth (Mais Seguro - Requer Configuração)

### 1. Configure Google OAuth:

**a) No Google Cloud Console:**
1. Acesse: https://console.cloud.google.com/
2. Crie um projeto ou selecione existente
3. Vá em: APIs & Services > Credentials
4. Create OAuth 2.0 Client ID
5. Authorized redirect URIs:
   ```
   http://localhost:3002/api/auth/callback/google
   ```

**b) No arquivo `.env`:**
```env
GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
NEXTAUTH_SECRET=gere-com-crypto-randomBytes
NEXTAUTH_URL=http://localhost:3002
```

### 2. Pré-aprove seu email:

Como você ainda não tem acesso, use o seed para pré-aprovar:

```bash
# Edite backend/prisma/seed-first-user.ts e adicione:
```

```typescript
// Adicione após criar o usuário:
await prisma.preApprovedEmail.create({
  data: {
    email: 'seu-email@gmail.com',
    roleId: superAdminRole.id,
    used: false,
  },
});
```

### 3. Faça login com Google:
1. Acesse: http://localhost:5174/admin/login
2. Clique em "Login com Google"
3. Escolha sua conta Google
4. Sistema cria automaticamente sua conta como SuperAdmin

---

## 🎯 Recomendação

**Para desenvolvimento rápido:**
→ Use **Opção 1** (email/senha padrão)

**Para produção:**
→ Use **Opção 3** (Google OAuth)

---

## 🔄 Fluxo Completo de Setup

```bash
# 1. Instalar dependências
cd backend
npm install

# 2. Configurar banco de dados
npx prisma generate
npx prisma db push

# 3. Criar roles (4 roles: SuperAdmin, Admin, Manager, User)
npx tsx prisma/seed-roles.ts

# 4. Criar primeiro SuperAdmin
npx tsx prisma/seed-first-user.ts

# 5. Iniciar backend
npm run dev

# 6. Em outro terminal - Frontend
cd frontend
npm install
npm run dev

# 7. Acessar aplicação
# http://localhost:5174/admin/login
```

---

## 🛡️ Depois do Primeiro Login

Como SuperAdmin, você pode:

1. **Pré-aprovar outros emails:**
   - Vá em: http://localhost:5174/admin/cnpj
   - Tab "Pré-Aprovações"
   - Adicione emails com a role desejada

2. **Gerenciar usuários:**
   - Tab "Usuários"
   - Editar roles
   - Ativar/desativar usuários

3. **Configurar HubSpot:**
   - Tab "Config HubSpot"
   - Adicionar API Key
   - Testar conexão

4. **Usar Consulta CNPJ:**
   - Acesse: http://localhost:5174/cnpj-query
   - Comece a consultar CNPJs!

---

## ❓ Problemas Comuns

### "Usuário não encontrado"
- Execute o seed: `npx tsx prisma/seed-first-user.ts`

### "Senha inválida"
- Senha padrão: `admin123`
- Ou altere no arquivo de seed

### "Email não pré-aprovado" (Google OAuth)
- Crie pré-aprovação manualmente no banco
- Ou use email/senha primeiro para acessar o painel

### "Forbidden" ou "Acesso negado"
- Verifique se o usuário tem role SuperAdmin
- Execute seed-roles antes: `npx tsx prisma/seed-roles.ts`

---

**Pronto!** Agora você pode fazer login e usar o sistema! 🎉
