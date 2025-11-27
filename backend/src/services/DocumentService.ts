import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import VariableService from './VariableService';
import TemplateService from './TemplateService';

const prisma = new PrismaClient();

export default class DocumentService {
  static async generateDocument(
    templateId: string,
    contractId: string,
    data: any
  ): Promise<{ id: string; filePath: string; fileName: string }> {
    // Buscar template
    const template = await TemplateService.getById(templateId);
    if (!template) throw new Error('Template não encontrado');
    if (!template.isActive) throw new Error('Template inativo');

    // Preparar dados para substituição
    const preparedData = VariableService.prepareDataForTemplate(data);

    // Carregar template DOCX
    const content = fs.readFileSync(template.filePath, 'binary');
    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    // Substituir variáveis
    doc.render(preparedData);

    // Gerar buffer do documento preenchido
    const buf = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });

    // Nome do arquivo gerado
    const timestamp = Date.now();
    const fileName = `${template.templateType}_${contractId}_${timestamp}.docx`;
    const filePath = path.join('uploads', 'generated', fileName);

    // Salvar arquivo
    fs.writeFileSync(filePath, buf);

    // Criar registro no banco
    const contractDocument = await prisma.contractDocument.create({
      data: {
        contractId,
        templateId,
        generatedFilePath: filePath,
        generatedFileName: fileName,
      },
    });

    return {
      id: contractDocument.id,
      filePath,
      fileName,
    };
  }

  static async generateMultipleDocuments(
    templateIds: string[],
    contractId: string,
    data: any
  ): Promise<Array<{ id: string; filePath: string; fileName: string; templateName: string }>> {
    const documents = [];

    for (const templateId of templateIds) {
      try {
        const doc = await this.generateDocument(templateId, contractId, data);
        const template = await TemplateService.getById(templateId);
        documents.push({
          ...doc,
          templateName: template?.name || 'Desconhecido',
        });
      } catch (error) {
        console.error(`Erro ao gerar documento do template ${templateId}:`, error);
        // Continua gerando os outros documentos
      }
    }

    return documents;
  }

  static async getContractDocuments(contractId: string) {
    return prisma.contractDocument.findMany({
      where: { contractId },
      include: { template: true },
    });
  }

  static async updateClickSignData(
    documentId: string,
    data: {
      clicksignDocumentKey?: string;
      clicksignStatus?: string;
      clicksignUrl?: string;
    }
  ) {
    return prisma.contractDocument.update({
      where: { id: documentId },
      data,
    });
  }
}
