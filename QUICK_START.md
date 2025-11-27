# 🚀 Quick Start - Sistema de Templates Múltiplos

## ✅ Status do Sistema

- **Backend:** ✅ Rodando em http://localhost:3002
- **Frontend:** ✅ Rodando em http://localhost:5174
- **Implementação:** ✅ 100% Completo

---

## 🎯 Acesso Rápido

### URLs Principais

| Tipo | URL | Descrição |
|------|-----|-----------|
| **Público** | http://localhost:5174 | Fluxo de criação de contratos |
| **Admin Login** | http://localhost:5174/admin/login | Login admin |
| **Admin Templates** | http://localhost:5174/admin/templates | Gerenciamento de templates |
| **API Health** | http://localhost:3002/api/health | Status da API |
| **Variáveis** | http://localhost:3002/api/variables | 28 variáveis disponíveis |

### Credenciais Admin

```
Email: admin@sistema.com.br
Senha: Admin123!@#
```

---

## 📝 Fluxo de Uso em 3 Passos

### 1️⃣ Preparar Templates (Admin)

1. Acesse: http://localhost:5174/admin/login
2. Faça login com as credenciais acima
3. Clique em **"Templates"** no header
4. Clique em **"Novo Template"**
5. Crie um template DOCX no Word com variáveis como:
   ```
   Empresa: {{razaoSocial}}
   CNPJ: {{cnpj}}
   Representante: {{rep1_nome}}
   ```
6. Faça upload do arquivo
7. Sistema extrai variáveis automaticamente

### 2️⃣ Selecionar Templates (Público)

1. Acesse: http://localhost:5174
2. Digite um CNPJ válido (ex: **21444981000136**)
3. Sistema busca dados da Receita Federal
4. Adicione representantes legais
5. **Marque os checkboxes** dos templates desejados
6. Preencha vidas, cashback, cronograma
7. Clique em **"Gerar Documentos"**

### 3️⃣ Visualizar e Enviar

1. Sistema gera todos os documentos selecionados
2. Visualize a lista de documentos gerados
3. Veja o nome do template e arquivo de cada um
4. Clique em **"Enviar para ClickSign"**
5. Documentos são enviados para assinatura

---

## 📊 28 Variáveis Disponíveis

### Empresa (13)
```
{{cnpj}}          {{razaoSocial}}     {{nomeFantasia}}
{{endereco}}      {{logradouro}}      {{numero}}
{{complemento}}   {{bairro}}          {{cidade}}
{{estado}}        {{cep}}             {{email}}
{{telefone}}
```

### Representantes (8)
```
{{rep1_nome}}       {{rep1_cpf}}       {{rep1_email}}      {{rep1_telefone}}
{{rep2_nome}}       {{rep2_cpf}}       {{rep2_email}}      {{rep2_telefone}}
```

### Contrato (4)
```
{{potentialLives}}              {{promisedLives}}
{{cashback}}                    {{implementationSchedule}}
```

### Datas (3)
```
{{dataAtual}}         # "21 de outubro de 2025"
{{dataAtualCurta}}    # "21/10/2025"
{{mesAno}}            # "Outubro de 2025"
```

---

## 📋 Templates Recomendados

Crie estes 4 templates no Word e faça upload:

### 1. Adesão Comercial
**Código:** `adesao_comercial`
**Variáveis principais:** empresa, representantes, contrato, datas

### 2. Termo de Abertura de Conta PJ
**Código:** `termo_conta_pj`
**Variáveis principais:** empresa, rep1

### 3. Convênio FOPAG
**Código:** `convenio_fopag`
**Variáveis principais:** empresa, vidas, cronograma

### 4. Aditivo Bonificação
**Código:** `aditivo_bonificacao`
**Variáveis principais:** empresa, cashback, datas

---

## 🧪 Teste Rápido

### Teste 1: Ver Variáveis
```bash
curl http://localhost:3002/api/variables | jq .
```

### Teste 2: Health Check
```bash
curl http://localhost:3002/api/health
```

### Teste 3: Upload Template (via interface web)
1. Acesse http://localhost:5174/admin/templates
2. Clique "Novo Template"
3. Faça upload de um .docx

### Teste 4: Criar Contrato (via interface web)
1. Acesse http://localhost:5174
2. Digite CNPJ: 21444981000136
3. Selecione templates
4. Gere documentos

---

## 🔧 Comandos Úteis

### Verificar Status dos Servidores
```bash
# Backend
curl http://localhost:3002/api/health

# Frontend
curl -I http://localhost:5174
```

### Ver Logs
```bash
# Backend
tail -f /tmp/backend.log

# Frontend
tail -f /tmp/frontend.log
```

### Reiniciar Servidores
Os servidores já estão rodando em modo watch (hot-reload automático).

---

## 📚 Documentação Completa

- **IMPLEMENTACAO_FINAL.md** - Documentação técnica completa
- **SISTEMA_TEMPLATES_COMPLETO.md** - Guia detalhado do sistema
- **README.md** - Documentação original do projeto

---

## 💡 Dicas

1. **Templates:** Use sempre `{{variavel}}` (com chaves duplas)
2. **Códigos:** Códigos de templates devem ser únicos (ex: `adesao_comercial`)
3. **Seleção:** Selecione quantos templates quiser no fluxo público
4. **Validação:** Sistema valida se pelo menos um template foi selecionado
5. **Variáveis:** Todas as 28 variáveis são opcionais nos templates

---

## ✅ Checklist de Verificação

- [x] Backend rodando na porta 3001
- [x] Frontend rodando na porta 5173
- [x] Banco de dados com migração aplicada
- [x] Diretórios de upload criados
- [x] Admin pode fazer login
- [x] Admin pode gerenciar templates
- [x] Público pode selecionar múltiplos templates
- [x] Sistema gera múltiplos documentos
- [x] Preview mostra todos os documentos

---

## 🎉 Está tudo pronto!

O sistema está 100% funcional e pronto para uso. Comece criando seus templates no admin e testando o fluxo público!
