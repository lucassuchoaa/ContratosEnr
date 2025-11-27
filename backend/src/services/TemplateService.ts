import { PrismaClient } from '@prisma/client';
import fs from 'fs';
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
