# ⚡ START HERE - Sistema CNPJ

## 🚀 Setup Rápido (5 minutos)

### 1. Backend - Setup Completo Automático

```bash
cd backend
npm run setup
```

Isso vai:
- ✅ Instalar dependências
- ✅ Gerar Prisma Client
- ✅ Criar banco de dados
- ✅ Criar 4 roles (SuperAdmin, Admin, Manager, User)
- ✅ Criar primeiro SuperAdmin

**Credenciais criadas:**
```
📧 Email: admin@empresa.com
🔑 Senha: admin123
```

### 2. Iniciar Backend

```bash
npm run dev
```
✅ Backend rodando em: `http://localhost:3002`

### 3. Frontend - Em outro terminal

```bash
cd frontend
npm install
npm run dev
```
✅ Frontend rodando em: `http://localhost:5174`

---

## 🔐 Fazer Login

1. Acesse: **http://localhost:5174/admin/login**

2. Use as credenciais:
   - **Email**: `admin@empresa.com`
   - **Senha**: `admin123`

3. ✅ Você está logado como SuperAdmin!

---

## 🎯 Páginas Disponíveis

Após o login:

- 📊 **Dashboard**: http://localhost:5174/admin/dashboard
- 🔍 **Consulta CNPJ**: http://localhost:5174/cnpj-query
- ⚙️ **Admin CNPJ**: http://localhost:5174/admin/cnpj

---

## 🔧 Comandos Úteis

### Backend
```bash
npm run dev           # Iniciar servidor
npm run seed:roles    # Criar/recriar roles
npm run seed:user     # Criar primeiro SuperAdmin
npm run setup         # Setup completo
```

### Frontend
```bash
npm run dev           # Iniciar servidor
npm run build         # Build para produção
```

---

## ⚙️ Configuração Opcional

### Google OAuth (Opcional)

Se quiser usar login com Google:

1. Configure no Google Cloud Console
2. Edite `backend/.env`:
```env
GOOGLE_CLIENT_ID=seu_client_id
GOOGLE_CLIENT_SECRET=seu_client_secret
NEXTAUTH_SECRET=gere-com-crypto
```

### HubSpot (Opcional)

Para exportar dados para HubSpot:

1. Faça login no sistema
2. Vá em: http://localhost:5174/admin/cnpj
3. Tab "Config HubSpot"
4. Adicione sua API Key
5. Teste a conexão

---

## 📝 Documentação Completa

- **Login e Setup**: `PRIMEIRO_LOGIN.md`
- **Portas**: `README_PORTAS.md` ou `PORTAS_CONFIGURADAS.md`
- **Sistema Completo**: `IMPLEMENTACAO_COMPLETA.md`
- **Testes Backend**: `BACKEND_COMPLETO_TESTE.md`
- **Frontend**: `FRONTEND_STATUS.md`

---

## ❓ Problemas Comuns

**Erro "Port already in use"**
```bash
# Mude as portas em backend/.env e frontend/vite.config.ts
```

**Erro "Cannot find module"**
```bash
cd backend
npm install
```

**Erro de Login**
```bash
# Recrie o usuário
cd backend
npm run seed:user
```

---

## 🎉 Pronto!

Sistema rodando e pronto para uso!

**Credenciais padrão:**
- Email: `admin@empresa.com`
- Senha: `admin123`

**⚠️ Altere a senha após o primeiro login!**
