# 🔐 Como Reativar a Autenticação

## Arquivos Modificados Temporariamente

### Frontend:

**1. `frontend/src/App.tsx`**
- **Mudança**: Removido `<ProtectedRoute>` de todas as rotas
- **Para reverter**: Adicionar de volta:
```typescript
<Route path="/admin/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
<Route path="/admin/templates" element={<ProtectedRoute><TemplatesPage /></ProtectedRoute>} />
<Route path="/cnpj-query" element={<ProtectedRoute><CNPJQuery /></ProtectedRoute>} />
<Route path="/admin/cnpj" element={<ProtectedRoute><AdminCNPJ /></ProtectedRoute>} />
```

**2. `frontend/src/services/cnpjApi.ts`**
- **Mudança**: Comentados os interceptors de request e response
- **Para reverter**: Descomentar linhas 13-34

**3. `frontend/src/contexts/AuthContext.tsx`**
- **Mudança**: Comentado useEffect que valida token
- **Para reverter**: Descomentar linhas 31-50

### Backend:

**4. `backend/.env`**
- **Mudança**: PORT=3002 (antes era 3001)
- **Nota**: Esta mudança deve permanecer!

**5. `backend/src/routes/cnpjQuery.routes.ts`**
- **Mudança**: Comentado `router.use(authMiddleware)` e `checkPermission`
- **Para reverter**: Descomentar linhas 9, 17, 27

**6. `backend/src/controllers/cnpjQuery.controller.ts`**
- **Mudanças**:
  - userId com fallback 'temp-user'
  - Comentado checkQueryLimit
  - getStats retorna dados dummy para temp-user
- **Para reverter**:
  - Remover `|| 'temp-user'` das linhas 15, 115, 167, 239
  - Descomentar checkQueryLimit nas linhas 28-32
  - Remover bloco temp de getStats (linhas 242-251)

## Script de Reversão Rápida

```bash
cd /Users/lucasuchoa/LandingContractSP

# Reverter frontend
git checkout frontend/src/App.tsx
git checkout frontend/src/services/cnpjApi.ts
git checkout frontend/src/contexts/AuthContext.tsx

# Reverter backend
git checkout backend/src/routes/cnpjQuery.routes.ts
git checkout backend/src/controllers/cnpjQuery.controller.ts

# Reiniciar servidores
# Backend
cd backend && npm run dev

# Frontend (em outro terminal)
cd frontend && npm run dev
```

## Checklist de Reversão

- [ ] Reverter App.tsx (adicionar ProtectedRoute)
- [ ] Reverter cnpjApi.ts (descomentar interceptors)
- [ ] Reverter AuthContext.tsx (descomentar validação)
- [ ] Reverter cnpjQuery.routes.ts (descomentar authMiddleware)
- [ ] Reverter cnpjQuery.controller.ts (remover temp-user)
- [ ] Reiniciar backend
- [ ] Reiniciar frontend
- [ ] Testar login funciona
- [ ] Testar rotas protegidas bloqueiam sem login

---

**Data da Modificação**: 2025-11-09
**Motivo**: Permitir visualização das páginas sem autenticação durante desenvolvimento
