# 🔧 Configuração das APIs - HubSpot e ClickSign

## ✅ Status Atual

O código das integrações está **100% implementado**, mas falta a **configuração das credenciais** e algumas configurações externas.

---

## 📋 O que falta fazer

### 1️⃣ Configurar Variáveis de Ambiente

Crie um arquivo `.env` no diretório `backend/` com as seguintes variáveis:

```env
# ClickSign API v3
CLICKSIGN_API_KEY=sua_chave_api_aqui
CLICKSIGN_BASE_URL=https://api.clicksign.com/v3
CLICKSIGN_WEBHOOK_SECRET=seu_secret_webhook_aqui

# HubSpot API
HUBSPOT_API_KEY=sua_chave_api_hubspot_aqui
HUBSPOT_BASE_URL=https://api.hubapi.com
```

### 2️⃣ Obter API Key do ClickSign

**Passo a passo:**

1. Acesse https://app.clicksign.com/ e faça login
2. Vá em **Configurações** → **API**
3. Clique em **Criar Access Token** ou **Gerenciar Tokens**
4. Copie o token gerado
5. Cole no arquivo `.env` como `CLICKSIGN_API_KEY`

**Documentação:** https://ajuda.clicksign.com/article/994-como-criar-um-acess-token

### 3️⃣ Configurar Webhook do ClickSign

**Para receber notificações quando documentos forem assinados:**

1. No painel do ClickSign, vá em **Configurações** → **Webhooks**
2. Clique em **Adicionar Webhook** ou **Novo Webhook**
3. Configure:
   - **URL**: `https://seu-dominio.com/api/webhooks/clicksign` (ou `http://localhost:3002/api/webhooks/clicksign` para desenvolvimento local usando ngrok)
   - **Eventos**: Selecione:
     - `document.signed` (documento assinado)
     - `close` (documento fechado)
   - **Secret**: Gere um secret e salve como `CLICKSIGN_WEBHOOK_SECRET` no `.env`

**Nota para desenvolvimento local:**
- Use [ngrok](https://ngrok.com/) ou similar para expor seu localhost
- Configure a URL do ngrok no webhook do ClickSign

### 4️⃣ Obter API Key do HubSpot

**Passo a passo:**

1. Acesse https://app.hubspot.com/ e faça login
2. Vá em **Settings** (⚙️) → **Integrations** → **Private Apps** ou **API Key**
3. **Opção A - API Key (Mais Simples):**
   - Vá em **Settings** → **Integrations** → **API Key**
   - Clique em **Create API Key**
   - Copie a chave gerada
   
   **OU**
   
   **Opção B - Private App (Recomendado para produção):**
   - Vá em **Settings** → **Integrations** → **Private Apps**
   - Clique em **Create a private app**
   - Dê um nome (ex: "Sistema de Contratos")
   - Configure os escopos necessários:
     - `crm.objects.deals.read`
     - `crm.objects.deals.write`
     - `files.ui_hidden.read`
     - `files.ui_hidden.write`
   - Clique em **Create**
   - Copie o token gerado

4. Cole no arquivo `.env` como `HUBSPOT_API_KEY`

**Documentação:** https://developers.hubspot.com/docs/api/working-with-oauth

### 5️⃣ Configurar Campo CNPJ no HubSpot

**O sistema precisa de um campo customizado chamado `cnpj` nos Deals:**

1. No HubSpot, vá em **Settings** → **Properties**
2. Selecione **Deal properties**
3. Clique em **Create property**
4. Configure:
   - **Label**: CNPJ
   - **Internal name**: `cnpj` (DEVE ser exatamente `cnpj` em minúsculas)
   - **Field type**: Single-line text
   - **Description**: CNPJ da empresa (14 dígitos)
5. Clique em **Save**

**⚠️ IMPORTANTE:** O nome interno (`internal name`) deve ser exatamente `cnpj` em minúsculas, pois o código busca por esse campo.

### 6️⃣ (Opcional) Criar Campo de Contrato Assinado no HubSpot

Se quiser rastrear quais deals têm contratos assinados:

1. No HubSpot, vá em **Settings** → **Properties** → **Deal properties**
2. Clique em **Create property**
3. Configure:
   - **Label**: Contrato Assinado
   - **Internal name**: `contrato_assinado`
   - **Field type**: Single-line text ou Dropdown (Sim/Não)
4. Crie também:
   - **Label**: Data Assinatura Contrato
   - **Internal name**: `data_assinatura_contrato`
   - **Field type**: Date picker

---

## 🧪 Testar as Integrações

### Teste ClickSign

```bash
# 1. Criar um contrato via interface web
# 2. Enviar para ClickSign usando o botão "Enviar para ClickSign"
# 3. Verificar se o link de assinatura foi gerado
# 4. Verificar logs:
tail -f backend/logs/combined.log | grep clicksign
```

### Teste HubSpot

```bash
# Verificar se o deal foi encontrado e o arquivo foi anexado
tail -f backend/logs/combined.log | grep hubspot
```

### Teste Completo (Fluxo End-to-End)

1. Criar um deal no HubSpot com o CNPJ da empresa
2. Criar um contrato via interface web
3. Enviar para ClickSign
4. Assinar o documento no ClickSign
5. Verificar se:
   - O webhook foi recebido
   - O documento assinado foi baixado
   - O arquivo foi anexado ao deal no HubSpot
   - As propriedades do deal foram atualizadas

---

## 📊 Logs de Integração

Todos os eventos são logados na tabela `IntegrationLog` do banco de dados:

```sql
SELECT * FROM IntegrationLog 
WHERE service IN ('clicksign', 'hubspot')
ORDER BY createdAt DESC
LIMIT 50;
```

Ou veja nos logs:

```bash
tail -f backend/logs/combined.log | grep -E "(clicksign|hubspot)"
```

---

## 🐛 Troubleshooting

### Erro: "Erro ao fazer upload do documento para ClickSign"

**Possíveis causas:**
- API Key inválida ou expirada
- Token sem permissões adequadas
- Arquivo PDF muito grande ou inválido

**Solução:**
1. Verifique se a `CLICKSIGN_API_KEY` está correta no `.env`
2. Gere um novo token no ClickSign
3. Verifique os logs em `backend/logs/error.log`

### Erro: "Deal não encontrado no HubSpot"

**Possíveis causas:**
- Não existe deal com o CNPJ no HubSpot
- Campo `cnpj` não foi criado ou tem nome diferente

**Solução:**
1. Crie um deal no HubSpot
2. Preencha o campo CNPJ no deal
3. Verifique se o campo tem nome interno exatamente `cnpj`
4. Use o CNPJ sem formatação (apenas números)

### Erro: "Erro ao fazer upload de arquivo para deal"

**Possíveis causas:**
- API Key do HubSpot sem permissão `files.ui_hidden.write`
- Deal ID inválido

**Solução:**
1. Verifique se a Private App tem permissão para arquivos
2. Verifique se o dealId existe no HubSpot
3. Verifique os logs detalhados

### Webhook não está sendo recebido

**Possíveis causas:**
- URL do webhook incorreta
- Secret não configurado corretamente
- Servidor não acessível publicamente (em desenvolvimento local)

**Solução:**
1. Use ngrok para desenvolvimento local
2. Verifique se o `CLICKSIGN_WEBHOOK_SECRET` está correto
3. Teste o webhook manualmente usando curl:
   ```bash
   curl -X POST http://localhost:3002/api/webhooks/clicksign \
     -H "Content-Type: application/json" \
     -d '{"event":"document.signed","document":{"key":"test-key"}}'
   ```

---

## ✅ Checklist Final

- [ ] Arquivo `.env` criado com todas as variáveis
- [ ] `CLICKSIGN_API_KEY` configurada e testada
- [ ] `CLICKSIGN_WEBHOOK_SECRET` configurado
- [ ] Webhook do ClickSign configurado (URL + eventos)
- [ ] `HUBSPOT_API_KEY` configurada e testada
- [ ] Campo `cnpj` criado nos Deals do HubSpot
- [ ] Teste de upload para ClickSign funcionando
- [ ] Teste de busca de deal no HubSpot funcionando
- [ ] Teste completo end-to-end funcionando

---

## 📚 Documentação de Referência

- **ClickSign API v3**: https://developers.clicksign.com/
- **HubSpot API v3**: https://developers.hubspot.com/docs/api/overview
- **HubSpot CRM Objects API**: https://developers.hubspot.com/docs/api/crm/deals
- **HubSpot Files API**: https://developers.hubspot.com/docs/api/files/files

---

## 💡 Dicas

1. **Desenvolvimento Local:**
   - Use ngrok para expor o localhost para webhooks
   - Teste com CNPJs de empresas reais no HubSpot
   - Use o ambiente de sandbox do ClickSign se disponível

2. **Produção:**
   - Use Private Apps no HubSpot (mais seguro)
   - Configure HTTPS obrigatório
   - Monitore os logs de integração regularmente
   - Configure alertas para erros recorrentes

3. **Segurança:**
   - Nunca commite o arquivo `.env` no git
   - Use variáveis de ambiente no servidor
   - Rotacione as API keys periodicamente
   - Mantenha os secrets seguros

---

**Última atualização:** 27/10/2025






