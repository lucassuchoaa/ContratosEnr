import ExcelJS from 'exceljs';
import { logger } from '../utils/logger';

interface ParsedSpreadsheet {
  cnpjs: string[];
  errors: string[];
  total: number;
  valid: number;
  invalid: number;
}

class SpreadsheetUploadService {
  /**
   * Parse planilha XLSX ou CSV e extrair CNPJs
   */
  async parseSpreadsheet(fileBuffer: Buffer, mimeType: string): Promise<ParsedSpreadsheet> {
    try {
      if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) {
        return await this.parseXLSX(fileBuffer);
      } else if (mimeType.includes('csv')) {
        return await this.parseCSV(fileBuffer);
      } else {
        throw new Error('Tipo de arquivo não suportado');
      }
    } catch (error: any) {
      logger.error('Erro ao fazer parse da planilha:', error);
      throw new Error('Falha ao processar planilha');
    }
  }

  /**
   * Parse arquivo XLSX
   */
  private async parseXLSX(buffer: Buffer): Promise<ParsedSpreadsheet> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);

    const cnpjs: string[] = [];
    const errors: string[] = [];

    // Usar a primeira worksheet
    const worksheet = workbook.worksheets[0];

    if (!worksheet) {
      throw new Error('Planilha vazia');
    }

    // Procurar coluna com "CNPJ" no cabeçalho
    let cnpjColumn: number | null = null;

    worksheet.getRow(1).eachCell((cell, colNumber) => {
      const value = cell.value?.toString().toLowerCase() || '';
      if (value.includes('cnpj')) {
        cnpjColumn = colNumber;
      }
    });

    // Se não encontrou coluna CNPJ, assumir primeira coluna
    if (cnpjColumn === null) {
      cnpjColumn = 1;
      logger.warn('Coluna CNPJ não encontrada, usando primeira coluna');
    }

    // Iterar pelas linhas (começando da linha 2, pulando cabeçalho)
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Pular cabeçalho

      const cellValue = row.getCell(cnpjColumn!).value;

      if (!cellValue) return; // Pular células vazias

      const cnpj = cellValue.toString().trim();

      if (this.isValidCNPJ(cnpj)) {
        cnpjs.push(this.cleanCNPJ(cnpj));
      } else {
        errors.push(`Linha ${rowNumber}: CNPJ inválido "${cnpj}"`);
      }
    });

    return {
      cnpjs: [...new Set(cnpjs)], // Remover duplicatas
      errors,
      total: cnpjs.length + errors.length,
      valid: cnpjs.length,
      invalid: errors.length,
    };
  }

  /**
   * Parse arquivo CSV
   */
  private async parseCSV(buffer: Buffer): Promise<ParsedSpreadsheet> {
    const content = buffer.toString('utf-8');
    const lines = content.split(/\r?\n/);

    const cnpjs: string[] = [];
    const errors: string[] = [];

    // Detectar separador (vírgula ou ponto-e-vírgula)
    const separator = lines[0].includes(';') ? ';' : ',';

    // Procurar índice da coluna CNPJ no cabeçalho
    const headers = lines[0].split(separator);
    let cnpjIndex = headers.findIndex(h =>
      h.toLowerCase().includes('cnpj')
    );

    // Se não encontrou, usar primeira coluna
    if (cnpjIndex === -1) {
      cnpjIndex = 0;
      logger.warn('Coluna CNPJ não encontrada em CSV, usando primeira coluna');
    }

    // Processar linhas
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue; // Pular linhas vazias

      const columns = line.split(separator);
      const cnpj = columns[cnpjIndex]?.trim();

      if (!cnpj) continue;

      if (this.isValidCNPJ(cnpj)) {
        cnpjs.push(this.cleanCNPJ(cnpj));
      } else {
        errors.push(`Linha ${i + 1}: CNPJ inválido "${cnpj}"`);
      }
    }

    return {
      cnpjs: [...new Set(cnpjs)], // Remover duplicatas
      errors,
      total: cnpjs.length + errors.length,
      valid: cnpjs.length,
      invalid: errors.length,
    };
  }

  /**
   * Validar formato e dígitos verificadores do CNPJ
   */
  private isValidCNPJ(cnpj: string): boolean {
    const cleaned = this.cleanCNPJ(cnpj);

    // Verificar se tem 14 dígitos
    if (cleaned.length !== 14) return false;

    // Verificar se todos são números
    if (!/^\d{14}$/.test(cleaned)) return false;

    // Verificar se não é sequência repetida
    if (/^(\d)\1{13}$/.test(cleaned)) return false;

    // Validar dígitos verificadores
    let length = cleaned.length - 2;
    let numbers = cleaned.substring(0, length);
    const digits = cleaned.substring(length);
    let sum = 0;
    let pos = length - 7;

    for (let i = length; i >= 1; i--) {
      sum += parseInt(numbers.charAt(length - i)) * pos--;
      if (pos < 2) pos = 9;
    }

    let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (result !== parseInt(digits.charAt(0))) return false;

    length = length + 1;
    numbers = cleaned.substring(0, length);
    sum = 0;
    pos = length - 7;

    for (let i = length; i >= 1; i--) {
      sum += parseInt(numbers.charAt(length - i)) * pos--;
      if (pos < 2) pos = 9;
    }

    result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (result !== parseInt(digits.charAt(1))) return false;

    return true;
  }

  /**
   * Limpar CNPJ removendo caracteres não numéricos
   */
  private cleanCNPJ(cnpj: string): string {
    return cnpj.replace(/\D/g, '');
  }
}

export const spreadsheetUploadService = new SpreadsheetUploadService();
