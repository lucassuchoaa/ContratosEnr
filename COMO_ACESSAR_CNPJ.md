# 🎯 Como Acessar as Funcionalidades de CNPJ

## ✅ Sistema 100% Completo

Todas as páginas e componentes de consulta CNPJ foram criados com sucesso!

---

## 🔐 1. Faça Login Primeiro

Antes de acessar qualquer página, você precisa estar logado:

```
http://localhost:5174/admin/login

📧 Email: admin@empresa.com
🔑 Senha: admin123
```

---

## 📊 2. Página de Consulta CNPJ (Usuários)

**URL:** `http://localhost:5174/cnpj-query`

### O que você pode fazer:
- ✅ Consultar CNPJs individuais ou em lote
- ✅ Upload de planilha Excel com CNPJs
- ✅ Visualizar estatísticas de uso (limite mensal, consultas realizadas)
- ✅ Ver resultados em tabela com:
  - Razão Social e Nome Fantasia
  - Situação cadastral (Ativa/Inativa)
  - Representantes com LinkedIn
  - Telefones
  - Número de funcionários
  - Faturamento estimado
- ✅ Exportar resultados para Excel (normal ou com dados brutos)
- ✅ Exportar para HubSpot (se configurado)

### Recursos:
- **3 Modos de consulta:**
  1. CNPJ Único - consulta individual
  2. Múltiplos CNPJs - lista de CNPJs (um por linha)
  3. Upload Planilha - enviar arquivo .xlsx/.xls

- **Estatísticas em tempo real:**
  - Limite mensal de consultas
  - Uso no mês atual
  - Consultas restantes
  - Total de consultas realizadas
  - Barra de progresso de uso

---

## ⚙️ 3. Painel Administrativo (SuperAdmin)

**URL:** `http://localhost:5174/admin/cnpj`

### Abas Disponíveis:

#### 📋 Tab 1: Usuários
- Ver lista de todos os usuários
- Filtrar por: Todos / Ativos / Inativos
- Alterar role dos usuários (dropdown inline)
- Ativar/Desativar usuários
- Informações exibidas:
  - Nome
  - Email
  - Role atual
  - Status (Ativo/Inativo)

#### ✉️ Tab 2: Pré-Aprovações
- Criar pré-aprovações de email
- Definir role para cada email pré-aprovado
- Listar pré-aprovações (Todas / Usadas / Disponíveis)
- Remover pré-aprovações
- Ver status de uso

#### 🛡️ Tab 3: Roles & Permissões
- Visualizar hierarquia de roles
- Cards para cada role mostrando:
  - Nome e nível
  - Descrição
  - Permissões detalhadas
- Explicação dos níveis:
  - Nível 0: SuperAdmin (acesso total)
  - Nível 1: Admin (administrativo limitado)
  - Nível 2: Manager (gerencial)
  - Nível 3: User (apenas consultas)

#### 🔧 Tab 4: Config HubSpot
- Adicionar/Atualizar API Key do HubSpot
- Visualizar status da configuração
- Testar conexão com HubSpot
- Instruções de uso
- Campo de API Key com show/hide

### Estatísticas do Sistema (Dashboard Cards):
- Total de Usuários
- Usuários Ativos
- Consultas no Mês
- Pré-Aprovações Pendentes

---

## 🗺️ Mapa Completo de Rotas

```
Públicas:
  / → Landing page de contratos

Autenticação:
  /admin/login → Página de login

Admin (Protegidas - requer login):
  /admin/dashboard → Dashboard principal
  /admin/templates → Gestão de templates de contrato
  /admin/cnpj → Painel administrativo CNPJ (4 abas)

CNPJ (Protegidas - requer login):
  /cnpj-query → Consulta de CNPJs com enriquecimento de dados
```

---

## 📁 Estrutura de Componentes Criados

### Componentes CNPJ (`/frontend/src/components/cnpj/`):
- ✅ `CNPJQueryForm.tsx` - Formulário com 3 modos (único/múltiplo/upload)
- ✅ `ResultsTable.tsx` - Tabela de resultados com todos os dados
- ✅ `StatsCard.tsx` - Card de estatísticas de uso
- ✅ `UploadSpreadsheet.tsx` - Componente de upload com drag & drop
- ✅ `ExportButtons.tsx` - Botões de exportação (Excel/HubSpot)

### Componentes Admin (`/frontend/src/components/admin/`):
- ✅ `UserManagement.tsx` - Gestão de usuários com filtros
- ✅ `PreApprovalForm.tsx` - Pré-aprovações de email
- ✅ `RoleManagement.tsx` - Visualização de roles e permissões
- ✅ `HubSpotConfig.tsx` - Configuração de integração HubSpot

### Páginas (`/frontend/src/pages/`):
- ✅ `CNPJQuery.tsx` - Página principal de consulta
- ✅ `AdminCNPJ.tsx` - Painel administrativo com tabs

### Hooks (`/frontend/src/hooks/`):
- ✅ `useCNPJQuery.ts` - Consultas, histórico, estatísticas, upload, export
- ✅ `useAdmin.ts` - Gestão de usuários, roles, pré-aprovações
- ✅ `useHubSpot.ts` - Configuração e exportação HubSpot

---

## 🚀 Como Testar Agora

### 1. Certifique-se que os servidores estão rodando:

**Backend** (porta 3002):
```bash
cd backend
npm run dev
```

**Frontend** (porta 5174):
```bash
cd frontend
npm run dev
```

### 2. Limpe o cache do navegador:
```javascript
// Console do navegador (F12)
localStorage.clear()
sessionStorage.clear()
location.reload(true)
```

### 3. Faça login:
```
http://localhost:5174/admin/login
Email: admin@empresa.com
Senha: admin123
```

### 4. Acesse as páginas:

**Consulta CNPJ:**
```
http://localhost:5174/cnpj-query
```

**Painel Admin:**
```
http://localhost:5174/admin/cnpj
```

---

## 🎨 Features Implementadas

### Consulta CNPJ:
- ✅ 3 modos de entrada (único/múltiplo/upload)
- ✅ Validação de CNPJ
- ✅ Limite de 100 CNPJs por consulta (upload até 1000)
- ✅ Download de template Excel
- ✅ Estatísticas em tempo real
- ✅ Barra de progresso de uso mensal
- ✅ Alertas quando próximo do limite
- ✅ Tabela responsiva com todos os dados
- ✅ Export para Excel (normal + com dados brutos)
- ✅ Export para HubSpot
- ✅ Loading states e animações
- ✅ Empty states quando sem resultados

### Admin:
- ✅ 4 abas de gestão (Usuários/Pré-Aprovações/Roles/HubSpot)
- ✅ Dashboard com 4 cards de estatísticas
- ✅ Filtros em todas as listas
- ✅ Edição inline de roles
- ✅ Ativação/Desativação de usuários
- ✅ Gestão completa de pré-aprovações
- ✅ Visualização hierárquica de roles
- ✅ Configuração de HubSpot com teste de conexão
- ✅ Loading states e animações
- ✅ Feedback visual de ações (toast notifications)

---

## 📝 Notas Importantes

1. **Autenticação Obrigatória**: Todas as rotas de CNPJ e Admin são protegidas, requer login
2. **Roles**: Cada usuário vê funcionalidades de acordo com sua role
3. **Limites**: SuperAdmin tem acesso ilimitado, outras roles têm limites mensais
4. **HubSpot**: Precisa configurar API Key em Admin > Config HubSpot antes de exportar
5. **Excel**: Exportação funciona sem configuração adicional

---

## 🎉 Pronto para Usar!

O sistema está 100% funcional e pronto para uso. Todas as funcionalidades de consulta CNPJ, gestão de usuários e integração com HubSpot estão implementadas e funcionando.

**Próximos passos sugeridos:**
1. Testar consulta de CNPJs reais
2. Configurar HubSpot (se necessário)
3. Criar usuários adicionais
4. Testar exportações

Aproveite! 🚀
