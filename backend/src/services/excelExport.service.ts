import ExcelJS from 'exceljs';
import { EnrichedCNPJData } from './cnpjEnrichment.service';
import { logger } from '../utils/logger';

class ExcelExportService {
  /**
   * Gera arquivo Excel com dados de consulta CNPJ
   */
  async generateCNPJReport(
    data: EnrichedCNPJData[],
    options?: {
      includeRawData?: boolean;
      fileName?: string;
    }
  ): Promise<Buffer> {
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Sistema de Consulta CNPJ';
      workbook.created = new Date();

      // Adicionar metadados
      workbook.properties.date1904 = false;

      // Criar worksheet principal
      const worksheet = workbook.addWorksheet('Consulta CNPJ', {
        properties: { tabColor: { argb: 'FF00FF00' } },
      });

      // Definir colunas
      worksheet.columns = [
        { header: 'CNPJ', key: 'cnpj', width: 20 },
        { header: 'Razão Social', key: 'razaoSocial', width: 40 },
        { header: 'Nome Fantasia', key: 'nomeFantasia', width: 30 },
        { header: 'Situação', key: 'situacao', width: 15 },
        { header: 'Data Abertura', key: 'dataAbertura', width: 15 },
        { header: 'Representante 1', key: 'rep1Nome', width: 30 },
        { header: 'Cargo Rep. 1', key: 'rep1Cargo', width: 25 },
        { header: 'LinkedIn Rep. 1', key: 'rep1LinkedIn', width: 50 },
        { header: 'Representante 2', key: 'rep2Nome', width: 30 },
        { header: 'Cargo Rep. 2', key: 'rep2Cargo', width: 25 },
        { header: 'LinkedIn Rep. 2', key: 'rep2LinkedIn', width: 50 },
        { header: 'Telefones', key: 'telefones', width: 30 },
        { header: 'Email', key: 'email', width: 35 },
        { header: 'Faturamento Estimado', key: 'faturamento', width: 25 },
        { header: 'Nº Funcionários', key: 'funcionarios', width: 20 },
        { header: 'Logradouro', key: 'logradouro', width: 40 },
        { header: 'Número', key: 'numero', width: 10 },
        { header: 'Complemento', key: 'complemento', width: 20 },
        { header: 'Bairro', key: 'bairro', width: 25 },
        { header: 'Cidade', key: 'cidade', width: 25 },
        { header: 'UF', key: 'uf', width: 10 },
        { header: 'CEP', key: 'cep', width: 15 },
      ];

      // Estilizar cabeçalho
      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' },
      };
      worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

      // Adicionar dados
      data.forEach((item, index) => {
        const row = worksheet.addRow({
          cnpj: this.formatCNPJ(item.cnpj),
          razaoSocial: item.razaoSocial || '',
          nomeFantasia: item.nomeFantasia || '',
          situacao: item.situacao || '',
          dataAbertura: item.dataAbertura || '',
          rep1Nome: item.representantes?.[0]?.nome || '',
          rep1Cargo: item.representantes?.[0]?.cargo || '',
          rep1LinkedIn: item.representantes?.[0]?.linkedinUrl || '',
          rep2Nome: item.representantes?.[1]?.nome || '',
          rep2Cargo: item.representantes?.[1]?.cargo || '',
          rep2LinkedIn: item.representantes?.[1]?.linkedinUrl || '',
          telefones: Array.isArray(item.telefones) ? item.telefones.join(', ') : '',
          email: item.email || '',
          faturamento: item.faturamentoEstimado || '',
          funcionarios: item.numeroFuncionarios || '',
          logradouro: item.endereco?.logradouro || '',
          numero: item.endereco?.numero || '',
          complemento: item.endereco?.complemento || '',
          bairro: item.endereco?.bairro || '',
          cidade: item.endereco?.cidade || '',
          uf: item.endereco?.uf || '',
          cep: item.endereco?.cep || '',
        });

        // Adicionar hyperlinks para LinkedIn
        if (item.representantes?.[0]?.linkedinUrl) {
          const cell = row.getCell('rep1LinkedIn');
          cell.value = {
            text: 'Ver perfil',
            hyperlink: item.representantes[0].linkedinUrl,
          };
          cell.font = { color: { argb: 'FF0000FF' }, underline: true };
        }

        if (item.representantes?.[1]?.linkedinUrl) {
          const cell = row.getCell('rep2LinkedIn');
          cell.value = {
            text: 'Ver perfil',
            hyperlink: item.representantes[1].linkedinUrl,
          };
          cell.font = { color: { argb: 'FF0000FF' }, underline: true };
        }

        // Zebrar linhas
        if (index % 2 === 0) {
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF2F2F2' },
          };
        }
      });

      // Adicionar filtros
      worksheet.autoFilter = {
        from: 'A1',
        to: `V1`,
      };

      // Congelar primeira linha
      worksheet.views = [{ state: 'frozen', xSplit: 0, ySplit: 1 }];

      // Se incluir dados brutos, criar worksheet adicional
      if (options?.includeRawData) {
        const rawWorksheet = workbook.addWorksheet('Dados Brutos');
        rawWorksheet.columns = [
          { header: 'CNPJ', key: 'cnpj', width: 20 },
          { header: 'JSON', key: 'json', width: 100 },
        ];

        data.forEach(item => {
          rawWorksheet.addRow({
            cnpj: this.formatCNPJ(item.cnpj),
            json: JSON.stringify(item, null, 2),
          });
        });
      }

      // Gerar buffer
      const buffer = await workbook.xlsx.writeBuffer();
      logger.info(`Excel gerado com ${data.length} registros`);

      return Buffer.from(buffer as ArrayBuffer);
    } catch (error) {
      logger.error('Erro ao gerar Excel:', error);
      throw new Error('Falha ao gerar arquivo Excel');
    }
  }

  /**
   * Gera template de planilha para upload
   */
  async generateTemplate(): Promise<Buffer> {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Template CNPJ');

      // Definir colunas
      worksheet.columns = [{ header: 'CNPJ', key: 'cnpj', width: 20 }];

      // Estilizar cabeçalho
      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' },
      };

      // Adicionar exemplos
      worksheet.addRow({ cnpj: '00.000.000/0001-91' });
      worksheet.addRow({ cnpj: '11.222.333/0001-44' });
      worksheet.addRow({ cnpj: '12.345.678/0001-90' });

      // Adicionar instruções em uma worksheet separada
      const instrucoes = workbook.addWorksheet('Instruções');
      instrucoes.getCell('A1').value = 'Instruções de Uso:';
      instrucoes.getCell('A1').font = { bold: true, size: 14 };

      instrucoes.getCell('A3').value =
        '1. Na aba "Template CNPJ", preencha a coluna "CNPJ" com os CNPJs que deseja consultar';
      instrucoes.getCell('A4').value = '2. Você pode usar CNPJ com ou sem formatação (00.000.000/0001-91 ou 00000000000191)';
      instrucoes.getCell('A5').value = '3. Máximo de 1000 CNPJs por arquivo';
      instrucoes.getCell('A6').value = '4. Salve o arquivo e faça upload no sistema';
      instrucoes.getCell('A7').value = '5. Aguarde o processamento e baixe o resultado';

      instrucoes.getColumn('A').width = 100;

      const buffer = await workbook.xlsx.writeBuffer();
      return Buffer.from(buffer as ArrayBuffer);
    } catch (error) {
      logger.error('Erro ao gerar template:', error);
      throw new Error('Falha ao gerar template');
    }
  }

  /**
   * Formata CNPJ para exibição
   */
  private formatCNPJ(cnpj: string): string {
    const clean = cnpj.replace(/\D/g, '');
    return clean.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  }
}

export const excelExportService = new ExcelExportService();
