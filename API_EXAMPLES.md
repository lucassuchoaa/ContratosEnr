# Exemplos de Uso da API

## 1. Buscar Dados da Empresa por CNPJ

### Request

```bash
curl -X GET http://localhost:3002/api/company/search/00000000000191
```

### Response (Success)

```json
{
  "success": true,
  "data": {
    "cnpj": "00000000000191",
    "razaoSocial": "BANCO DO BRASIL S.A.",
    "nomeFantasia": "BANCO DO BRASIL",
    "email": "",
    "telefone": "6133101000",
    "logradouro": "SBS Quadra 1 Bloco G Lote 32",
    "numero": "SN",
    "complemento": "",
    "bairro": "ASA SUL",
    "cidade": "Brasilia",
    "uf": "DF",
    "cep": "70073901",
    "situacaoCadastral": "Ativa",
    "dataAbertura": "1966-04-10"
  }
}
```

### Response (Error - CNPJ Inválido)

```json
{
  "error": "CNPJ inválido",
  "message": "Por favor, forneça um CNPJ válido com 14 dígitos"
}
```

## 2. Criar Contrato

### Request

```bash
curl -X POST http://localhost:3002/api/contracts \
  -H "Content-Type: application/json" \
  -d '{
    "company": {
      "cnpj": "00000000000191",
      "razaoSocial": "BANCO DO BRASIL S.A.",
      "nomeFantasia": "BANCO DO BRASIL",
      "email": "contato@bb.com.br",
      "telefone": "6133101000",
      "logradouro": "SBS Quadra 1 Bloco G Lote 32",
      "numero": "SN",
      "bairro": "ASA SUL",
      "cidade": "Brasilia",
      "uf": "DF",
      "cep": "70073901",
      "situacaoCadastral": "Ativa"
    },
    "representatives": [
      {
        "nome": "João da Silva",
        "cpf": "12345678901",
        "rg": "MG1234567",
        "email": "joao@bb.com.br",
        "telefone": "11987654321",
        "cargo": "Diretor",
        "ordem": 1
      }
    ],
    "contractDetails": {
      "templateType": "saude_empresarial",
      "quantidadePotencialVidas": 150,
      "totalVidasPrometidas": 100,
      "cashback": "R$ 15.000,00",
      "cronogramaImplantacao": "Fase 1 (30 dias): Cadastramento\nFase 2 (60 dias): Treinamento\nFase 3 (90 dias): Go-live"
    }
  }'
```

### Response (Success)

```json
{
  "success": true,
  "data": {
    "id": "clx123abc456def789",
    "status": "draft",
    "localFilePath": "/path/to/contracts/contrato_clx123abc456def789_1234567890.pdf",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## 3. Listar Contratos

### Request

```bash
curl -X GET http://localhost:3002/api/contracts
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clx123abc456def789",
      "companyId": "clx987zyx654wvu321",
      "templateType": "saude_empresarial",
      "quantidadePotencialVidas": 150,
      "totalVidasPrometidas": 100,
      "cashback": "R$ 15.000,00",
      "cronogramaImplantacao": "Fase 1...",
      "status": "signed",
      "clicksignDocumentKey": "abc123-def456-ghi789",
      "clicksignRequestKey": "req-abc123",
      "signedDocumentUrl": "/path/to/signed.pdf",
      "hubspotDealId": "12345678",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T11:45:00.000Z",
      "sentAt": "2024-01-15T10:35:00.000Z",
      "signedAt": "2024-01-15T11:45:00.000Z",
      "company": {
        "id": "clx987zyx654wvu321",
        "cnpj": "00000000000191",
        "razaoSocial": "BANCO DO BRASIL S.A.",
        "email": "contato@bb.com.br"
      }
    }
  ]
}
```

## 4. Enviar Contratos para ClickSign

### Request

```bash
curl -X POST http://localhost:3002/api/contracts/send-clicksign \
  -H "Content-Type: application/json" \
  -d '{
    "contractIds": ["clx123abc456def789"],
    "customMessage": "Por favor, assine este contrato de prestação de serviços."
  }'
```

### Response (Success)

```json
{
  "success": true,
  "contracts": [
    {
      "contractId": "clx123abc456def789",
      "clicksignDocumentKey": "abc123-def456-ghi789",
      "clicksignRequestKey": "req-abc123",
      "signatureUrl": "https://app.clicksign.com/sign/abc123-def456-ghi789"
    }
  ]
}
```

### Response (Partial Success com Erros)

```json
{
  "success": true,
  "contracts": [
    {
      "contractId": "clx123abc456def789",
      "clicksignDocumentKey": "abc123-def456-ghi789",
      "clicksignRequestKey": "req-abc123",
      "signatureUrl": "https://app.clicksign.com/sign/abc123-def456-ghi789"
    }
  ],
  "errors": [
    {
      "contractId": "clx999invalid000",
      "error": "Contrato não encontrado"
    }
  ]
}
```

## 5. Webhook do ClickSign

### Request (Recebido do ClickSign)

```bash
curl -X POST http://localhost:3002/api/webhooks/clicksign \
  -H "Content-Type: application/json" \
  -d '{
    "event": "document.signed",
    "document": {
      "key": "abc123-def456-ghi789",
      "status": "closed",
      "finished_at": "2024-01-15T11:45:00.000Z"
    }
  }'
```

### Response

```json
{
  "success": true
}
```

### Processo do Webhook

1. ClickSign notifica que documento foi assinado
2. Backend busca o contrato pelo `document.key`
3. Backend baixa o documento assinado do ClickSign
4. Backend salva o documento localmente
5. Backend busca o deal no HubSpot pelo CNPJ
6. Backend faz upload do documento para o HubSpot
7. Backend atualiza status do contrato para "completed"

## 6. Health Check

### Request

```bash
curl -X GET http://localhost:3002/api/health
```

### Response

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Códigos de Status HTTP

- `200 OK` - Requisição bem-sucedida
- `201 Created` - Recurso criado com sucesso
- `400 Bad Request` - Dados inválidos
- `404 Not Found` - Recurso não encontrado
- `429 Too Many Requests` - Rate limit excedido
- `500 Internal Server Error` - Erro no servidor

## Rate Limiting

- **Limite**: 100 requisições por minuto por IP
- **Header de resposta**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`

Se exceder o limite:

```json
{
  "error": "Too Many Requests",
  "message": "Muitas requisições deste IP, por favor tente novamente mais tarde."
}
```

## Logs de Integração

Todas as integrações (BrasilAPI, ClickSign, HubSpot) são registradas no banco de dados:

```sql
SELECT * FROM IntegrationLog
WHERE service = 'clicksign'
ORDER BY createdAt DESC;
```

Campos:
- `service`: brasilapi | clicksign | hubspot
- `action`: consultar_cnpj | upload_document | find_deal_by_cnpj | etc
- `status`: success | error
- `requestData`: JSON com dados da requisição
- `responseData`: JSON com dados da resposta
- `errorMessage`: Mensagem de erro (se houver)
- `createdAt`: Timestamp

## Testes com Postman

Importe esta coleção no Postman:

```json
{
  "info": {
    "name": "Contract Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Search Company by CNPJ",
      "request": {
        "method": "GET",
        "url": "http://localhost:3002/api/company/search/00000000000191"
      }
    },
    {
      "name": "Create Contract",
      "request": {
        "method": "POST",
        "url": "http://localhost:3002/api/contracts",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{ /* Example JSON from above */ }"
        }
      }
    }
  ]
}
```

## Dicas de Desenvolvimento

### Testar localmente sem ClickSign/HubSpot

Comente temporariamente as chamadas às APIs externas e simule respostas:

```typescript
// Em ClickSignService.ts
async uploadDocument() {
  // return await this.api.post(...) // Comente isso
  return 'mock-document-key-123'; // Retorne um mock
}
```

### Ver logs em tempo real

```bash
cd backend
tail -f logs/combined.log | grep -i "clicksign\|hubspot"
```

### Limpar contratos de teste

```bash
cd backend
npx prisma studio
# Abra o navegador e delete registros da tabela Contract
```
