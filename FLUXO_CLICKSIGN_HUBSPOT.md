# 🔄 Fluxo Automático ClickSign → HubSpot

## 📋 Visão Geral

O sistema está configurado para processar automaticamente os contratos após todas as assinaturas serem concluídas, baixar os documentos assinados e enviá-los para o HubSpot no deal associado ao CNPJ usado na criação do processo.

---

## 🔄 Fluxo Completo

### 1️⃣ Criação do Contrato
- Usuário cria contrato via interface web
- Sistema gera um ou múltiplos documentos (templates)
- Documentos são salvos no banco de dados

### 2️⃣ Envio para ClickSign
- Usuário clica em "Enviar para ClickSign"
- Sistema faz upload de cada documento para o ClickSign
- Cria signatários (representantes legais)
- Cria lista de assinatura vinculando documentos e signatários
- Salva `clicksignDocumentKey` de cada documento no banco

### 3️⃣ Assinatura dos Documentos
- Signatários recebem email do ClickSign
- Cada um assina seus documentos
- ClickSign envia webhook para `/api/webhooks/clicksign` quando cada documento é assinado

### 4️⃣ Processamento do Webhook (AUTOMÁTICO)

Quando o ClickSign envia um webhook:

1. **Recepção do Evento**
   - Sistema recebe evento `document.signed` ou `close`
   - Identifica qual documento foi assinado pelo `documentKey`

2. **Verificação de Status**
   - Busca o contrato associado ao documento
   - Verifica o status de TODOS os documentos do contrato no ClickSign
   - Aguarda até que TODOS estejam finalizados

3. **Quando TODOS os Documentos Estão Assinados:**
   - ✅ Baixa todos os documentos assinados
   - ✅ Atualiza status do contrato para `signed` ou `completed`
   - ✅ Busca deal no HubSpot usando o CNPJ da empresa
   - ✅ Envia TODOS os documentos assinados para o deal
   - ✅ Atualiza propriedades do deal (contrato_assinado, data_assinatura_contrato)

---

## 🔍 Critérios de Finalização

Um documento é considerado finalizado quando:
- Status = `closed` OU
- Status = `signed` E `finished_at` não é null OU
- `finished_at` não é null

Um contrato é processado completamente quando:
- **TODOS** os documentos do contrato estão finalizados
- Pelo menos um documento foi assinado (trigger do webhook)

---

## 📊 Estados do Contrato

| Status | Descrição |
|--------|-----------|
| `draft` | Contrato criado, aguardando envio |
| `sent` | Enviado para ClickSign, aguardando assinaturas |
| `signed` | Pelo menos um documento assinado, aguardando outros |
| `completed` | Todos os documentos assinados e enviados para HubSpot |
| `error` | Erro no processamento |

---

## 🎯 Comportamento por Sistema

### Sistema Novo (Múltiplos Templates)
- Contrato pode ter múltiplos documentos (ContractDocument)
- Cada documento tem seu próprio `clicksignDocumentKey`
- Sistema verifica TODOS antes de processar
- Todos são enviados para HubSpot quando completo

### Sistema Antigo (Um único documento)
- Contrato tem apenas `localFilePath` e `clicksignDocumentKey`
- Processa imediatamente quando assinado
- Um único documento enviado para HubSpot

---

## 📝 Logs e Rastreamento

Todos os eventos são logados:

```bash
# Ver logs do webhook
tail -f backend/logs/combined.log | grep -E "(webhook|clicksign|hubspot)"
```

**Eventos registrados:**
- Recebimento de webhook
- Verificação de status de documentos
- Download de documentos assinados
- Envio para HubSpot
- Erros e avisos

**Tabela IntegrationLog:**
- Todas as operações com ClickSign e HubSpot são registradas
- Útil para debugging e auditoria

---

## ⚙️ Configuração Necessária

### 1. Variáveis de Ambiente (.env)

```env
CLICKSIGN_API_KEY=sua_chave_aqui
CLICKSIGN_BASE_URL=https://api.clicksign.com/v3
CLICKSIGN_WEBHOOK_SECRET=seu_secret_aqui
HUBSPOT_API_KEY=sua_chave_aqui
HUBSPOT_BASE_URL=https://api.hubapi.com
```

### 2. Webhook do ClickSign

No painel do ClickSign:
- **URL**: `https://seu-dominio.com/api/webhooks/clicksign`
- **Eventos**:
  - `document.signed` ✅
  - `close` ✅
- **Secret**: Configure e salve no `.env`

### 3. Campo CNPJ no HubSpot

- Criar campo customizado `cnpj` nos Deals
- Nome interno deve ser exatamente `cnpj` (minúsculas)

---

## 🧪 Testando o Fluxo

### Teste 1: Criar Contrato
1. Acesse http://localhost:5174
2. Crie um contrato com múltiplos templates
3. Envie para ClickSign

### Teste 2: Simular Webhook (Desenvolvimento)

```bash
curl -X POST http://localhost:3002/api/webhooks/clicksign \
  -H "Content-Type: application/json" \
  -d '{
    "event": "document.signed",
    "document": {
      "key": "DOCUMENT_KEY_AQUI"
    }
  }'
```

### Teste 3: Verificar Processamento

```bash
# Ver logs em tempo real
tail -f backend/logs/combined.log

# Verificar status no banco
# SQL: SELECT * FROM Contract WHERE id = 'CONTRACT_ID'
```

---

## 🐛 Troubleshooting

### Webhook não é recebido
- Verificar se o webhook está configurado no ClickSign
- Para desenvolvimento local, usar ngrok
- Verificar logs: `tail -f backend/logs/error.log`

### Documentos não são enviados para HubSpot
- Verificar se o deal existe no HubSpot com o CNPJ correto
- Verificar se o campo `cnpj` está criado
- Verificar logs de erro do HubSpot

### Contrato não é processado mesmo com todos assinados
- Verificar status dos documentos no ClickSign manualmente
- Verificar se `finished_at` está preenchido
- Verificar logs para erros de verificação de status

### Documentos duplicados no HubSpot
- O sistema verifica se todos estão assinados antes de enviar
- Cada documento é enviado uma vez quando completo
- Verificar se webhooks estão sendo duplicados

---

## 📈 Melhorias Implementadas

✅ **Verificação Inteligente**: Sistema verifica status real do ClickSign antes de processar  
✅ **Múltiplos Documentos**: Suporta contratos com múltiplos templates  
✅ **Processamento Completo**: Só processa quando TODOS os documentos estão assinados  
✅ **Envio Automático**: Todos os documentos são enviados para HubSpot automaticamente  
✅ **Rastreamento**: Logs detalhados em cada etapa  
✅ **Tratamento de Erros**: Continua processando mesmo se algum documento falhar  

---

## ✅ Checklist de Verificação

- [ ] Webhook configurado no ClickSign
- [ ] `CLICKSIGN_WEBHOOK_SECRET` configurado no `.env`
- [ ] Campo `cnpj` criado no HubSpot
- [ ] `HUBSPOT_API_KEY` configurado no `.env`
- [ ] Testado criar contrato e enviar para ClickSign
- [ ] Testado receber webhook após assinatura
- [ ] Verificado que documentos são enviados para HubSpot
- [ ] Logs estão sendo registrados corretamente

---

**Última atualização:** 31/10/2025






