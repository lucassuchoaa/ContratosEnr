# Sistema de Templates Múltiplos - Progresso e Próximos Passos

## ✅ FASE 1 COMPLETA - Banco de Dados e Estrutura

### O que foi implementado:

1. **✅ Schema Prisma Atualizado**
   - Modelo `ContractDocument` criado (relação many-to-many entre Contract e Template)
   - Modelo `ContractTemplate` modificado com campos de arquivo:
     - `filePath`, `fileName`, `mimeType`, `fileSize`
   - Relação `documents` adicionada em `Contract`

2. **✅ Migração Aplicada**
   - Migração `20251022015116_add_multiple_templates_system` criada e aplicada
   - Banco de dados sincronizado

3. **✅ Estrutura de Pastas**
   - `/uploads/templates/` - para templates DOCX originais
   - `/uploads/generated/` - para contratos gerados

4. **✅ Dependências Instaladas**
   - `multer` - upload de arquivos
   - `docxtemplater` - processamento de templates DOCX
   - `pizzip` - requerido pelo docxtemplater
   - `@types/multer` - types para TypeScript

---

## 📋 Próximos Passos - FASE 2 e 3

### FASE 2 - Backend Services e Controllers

#### 1. Criar `/backend/src/middleware/upload.ts`
```typescript
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/templates/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

export const uploadMiddleware = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos .docx são permitidos'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});
```

#### 2. Criar `/backend/src/services/VariableService.ts`
```typescript
// Lista de variáveis disponíveis para usar nos templates
const AVAILABLE_VARIABLES = [
  { name: '{{cnpj}}', description: 'CNPJ da empresa', example: '12.345.678/0001-90' },
  { name: '{{razaoSocial}}', description: 'Razão Social', example: 'Empresa LTDA' },
  { name: '{{nomeFantasia}}', description: 'Nome Fantasia', example: 'Empresa' },
  { name: '{{endereco}}', description: 'Endereço completo', example: 'Rua X, 123' },
  { name: '{{cidade}}', description: 'Cidade', example: 'São Paulo' },
  { name: '{{estado}}', description: 'UF', example: 'SP' },
  { name: '{{cep}}', description: 'CEP', example: '01234-567' },
  { name: '{{email}}', description: 'Email da empresa', example: 'contato@empresa.com' },
  { name: '{{telefone}}', description: 'Telefone', example: '(11) 98765-4321' },
  { name: '{{rep1_nome}}', description: 'Nome representante 1', example: 'João Silva' },
  { name: '{{rep1_cpf}}', description: 'CPF representante 1', example: '123.456.789-00' },
  { name: '{{rep1_email}}', description: 'Email representante 1', example: 'joao@empresa.com' },
  { name: '{{rep2_nome}}', description: 'Nome representante 2', example: 'Maria Santos' },
  { name: '{{rep2_cpf}}', description: 'CPF representante 2', example: '987.654.321-00' },
  { name: '{{potentialLives}}', description: 'Vidas potenciais', example: '500' },
  { name: '{{promisedLives}}', description: 'Vidas prometidas', example: '300' },
  { name: '{{cashback}}', description: 'Cashback', example: 'R$ 5.000,00' },
  { name: '{{implementationSchedule}}', description: 'Cronograma', example: '30 dias' },
  { name: '{{dataAtual}}', description: 'Data atual', example: '21 de outubro de 2025' },
];

export default class VariableService {
  static getAvailableVariables() {
    return AVAILABLE_VARIABLES;
  }

  static extractVariablesFromContent(content: string): string[] {
    const regex = /\{\{(\w+)\}\}/g;
    const matches = content.matchAll(regex);
    return Array.from(new Set(Array.from(matches).map(m => `{{${m[1]}}}`)));
  }
}
```

#### 3. Criar `/backend/src/services/TemplateService.ts`
```typescript
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import VariableService from './VariableService';

const prisma = new PrismaClient();

export default class TemplateService {
  static async create(data: {
    name: string;
    description?: string;
    templateType: string;
    filePath: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    createdBy?: string;
  }) {
    // Extrair variáveis do arquivo DOCX
    const variables = await this.extractVariablesFromFile(data.filePath);

    return prisma.contractTemplate.create({
      data: {
        ...data,
        variables: JSON.stringify(variables),
      },
    });
  }

  static async list(filters?: { isActive?: boolean }) {
    return prisma.contractTemplate.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getById(id: string) {
    return prisma.contractTemplate.findUnique({ where: { id } });
  }

  static async delete(id: string) {
    const template = await this.getById(id);
    if (!template) throw new Error('Template não encontrado');

    // Deletar arquivo físico
    if (fs.existsSync(template.filePath)) {
      fs.unlinkSync(template.filePath);
    }

    return prisma.contractTemplate.delete({ where: { id } });
  }

  static async toggleActive(id: string) {
    const template = await this.getById(id);
    if (!template) throw new Error('Template não encontrado');

    return prisma.contractTemplate.update({
      where: { id },
      data: { isActive: !template.isActive },
    });
  }

  private static async extractVariablesFromFile(filePath: string): Promise<string[]> {
    try {
      const content = fs.readFileSync(filePath, 'binary');
      const zip = new PizZip(content);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      const text = doc.getFullText();
      return VariableService.extractVariablesFromContent(text);
    } catch (error) {
      console.error('Erro ao extrair variáveis:', error);
      return [];
    }
  }
}
```

#### 4. Criar `/backend/src/controllers/TemplateController.ts`
```typescript
import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import TemplateService from '../services/TemplateService';
import VariableService from '../services/VariableService';
import logger from '../utils/logger';

class TemplateController {
  async upload(req: AuthRequest, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Arquivo não enviado' });
      }

      const { name, description, templateType } = req.body;

      const template = await TemplateService.create({
        name,
        description,
        templateType,
        filePath: req.file.path,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        createdBy: req.user?.id,
      });

      logger.info('Template criado', { templateId: template.id, userId: req.user?.id });
      res.json(template);
    } catch (error: any) {
      logger.error('Erro ao criar template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async list(req: AuthRequest, res: Response) {
    try {
      const { activeOnly } = req.query;
      const filters = activeOnly === 'true' ? { isActive: true } : undefined;

      const templates = await TemplateService.list(filters);
      res.json(templates);
    } catch (error: any) {
      logger.error('Erro ao listar templates', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const template = await TemplateService.getById(id);

      if (!template) {
        return res.status(404).json({ error: 'Template não encontrado' });
      }

      res.json(template);
    } catch (error: any) {
      logger.error('Erro ao buscar template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      await TemplateService.delete(id);

      logger.info('Template deletado', { templateId: id, userId: req.user?.id });
      res.json({ success: true });
    } catch (error: any) {
      logger.error('Erro ao deletar template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async toggleActive(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const template = await TemplateService.toggleActive(id);

      logger.info('Template ativado/desativado', { templateId: id, isActive: template.isActive });
      res.json(template);
    } catch (error: any) {
      logger.error('Erro ao alterar status do template', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  async getAvailableVariables(req: AuthRequest, res: Response) {
    res.json(VariableService.getAvailableVariables());
  }
}

export default new TemplateController();
```

#### 5. Adicionar rotas em `/backend/src/routes/index.ts`
```typescript
import { uploadMiddleware } from '../middleware/upload';
import TemplateController from '../controllers/TemplateController';

// Adicionar após as rotas admin existentes:

// Template routes (Admin - protected)
router.post('/admin/templates', authMiddleware, uploadMiddleware.single('file'), TemplateController.upload);
router.get('/admin/templates', authMiddleware, TemplateController.list);
router.get('/admin/templates/:id', authMiddleware, TemplateController.getById);
router.delete('/admin/templates/:id', authMiddleware, TemplateController.delete);
router.patch('/admin/templates/:id/toggle', authMiddleware, TemplateController.toggleActive);

// Variables (Public)
router.get('/variables', TemplateController.getAvailableVariables);
```

---

## 🎯 Resumo do Sistema Planejado

### Arquitetura Completa:
1. **Admin faz upload** de templates DOCX com variáveis `{{...}}`
2. **Sistema extrai** automaticamente as variáveis do arquivo
3. **Usuário público** seleciona múltiplos templates ao criar contrato
4. **Sistema gera** múltiplos documentos preenchendo variáveis
5. **Envia todos** para ClickSign simultaneamente
6. **Rastreia status** individual de cada documento

### Variáveis Disponíveis:
- Empresa: cnpj, razaoSocial, email, endereço completo
- Representantes 1 e 2: nome, CPF, email, telefone
- Contrato: potentialLives, promisedLives, cashback, cronograma
- Extras: dataAtual

### Templates Padrão:
- Adesão Comercial
- Termo de Abertura de Conta PJ
- Convênio FOPAG
- Aditivo Bonificação

---

## 📝 Checklist de Implementação

### FASE 1 - Banco de Dados ✅
- [x] Schema Prisma atualizado
- [x] Migração criada e aplicada
- [x] Diretórios de upload criados
- [x] Dependências instaladas

### FASE 2 - Backend Services (Em Progresso)
- [ ] Middleware upload.ts
- [ ] VariableService.ts
- [ ] TemplateService.ts
- [ ] DocumentService.ts (geração de contratos)
- [ ] TemplateController.ts
- [ ] Rotas adicionadas

### FASE 3 - Geração Múltipla
- [ ] Modificar ContractController
- [ ] Modificar ClickSignService
- [ ] Criar DocumentService completo

### FASE 4 - Frontend Admin
- [ ] TemplatesPage.tsx
- [ ] TemplateUploadModal.tsx
- [ ] Rota /admin/templates

### FASE 5 - Frontend Público
- [ ] Modificar ContractDetailsForm
- [ ] Modificar ContractPreview
- [ ] Teste end-to-end

---

## 🚀 Como Continuar

1. **Copiar e colar os códigos** dos arquivos listados acima
2. **Testar upload** de template via Postman/curl
3. **Criar interface admin** para gerenciar templates
4. **Modificar fluxo público** para seleção múltipla
5. **Implementar geração** de múltiplos documentos

---

## 📖 Documentação de Uso

### Upload de Template (Admin)
```bash
curl -X POST http://localhost:3002/api/admin/templates \
  -H "Authorization: Bearer {token}" \
  -F "file=@template.docx" \
  -F "name=Adesão Comercial" \
  -F "templateType=adesao_comercial" \
  -F "description=Contrato de adesão padrão"
```

### Listar Templates
```bash
curl http://localhost:3002/api/admin/templates \
  -H "Authorization: Bearer {token}"
```

### Ver Variáveis Disponíveis
```bash
curl http://localhost:3002/api/variables
```

---

**Status Atual:** FASE 1 completa. Banco pronto para receber templates com seleção múltipla.
