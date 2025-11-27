import PDFDocument from 'pdfkit';
import type PDFKit from 'pdfkit';
import fs from 'fs';
import path from 'path';
import config from '../config';
import logger from '../utils/logger';
import { CompanyData, RepresentativeData, ContractData } from '../../../shared/types';

interface ContractGenerationData {
  company: CompanyData;
  representatives: RepresentativeData[];
  contractDetails: ContractData;
}

class ContractGeneratorService {
  private ensureDirectoryExists(dirPath: string) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  async generateContract(data: ContractGenerationData, contractId: string): Promise<string> {
    try {
      logger.info('Gerando contrato', { contractId, templateType: data.contractDetails.templateType });

      this.ensureDirectoryExists(config.storage.contractsDir);

      const filename = `contrato_${contractId}_${Date.now()}.pdf`;
      const filePath = path.join(config.storage.contractsDir, filename);

      // Criar PDF usando PDFKit
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50,
        },
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Cabeçalho
      this.addHeader(doc, data);

      // Conteúdo do contrato baseado no template
      this.addContractContent(doc, data);

      // Rodapé e assinaturas
      this.addSignatureSection(doc, data.representatives);

      doc.end();

      // Aguardar finalização do stream
      await new Promise<void>((resolve, reject) => {
        stream.on('finish', () => resolve());
        stream.on('error', reject);
      });

      logger.info('Contrato gerado com sucesso', { contractId, filePath });

      return filePath;
    } catch (error: any) {
      logger.error('Erro ao gerar contrato', {
        contractId,
        error: error.message,
      });
      throw new Error('Erro ao gerar contrato');
    }
  }

  private addHeader(doc: PDFKit.PDFDocument, data: ContractGenerationData) {
    // Título
    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('CONTRATO DE PRESTAÇÃO DE SERVIÇOS', {
        align: 'center',
      })
      .moveDown();

    // Dados da empresa
    doc
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('CONTRATANTE:', { continued: false })
      .font('Helvetica')
      .fontSize(10)
      .text(`Razão Social: ${data.company.razaoSocial}`)
      .text(`CNPJ: ${data.company.cnpj}`)
      .text(
        `Endereço: ${data.company.logradouro}, ${data.company.numero}${
          data.company.complemento ? `, ${data.company.complemento}` : ''
        }`
      )
      .text(`Bairro: ${data.company.bairro} - ${data.company.cidade}/${data.company.uf}`)
      .text(`CEP: ${data.company.cep}`)
      .text(`Email: ${data.company.email}`)
      .moveDown();

    // Representantes legais
    data.representatives.forEach((rep, index) => {
      doc
        .fontSize(12)
        .font('Helvetica-Bold')
        .text(`REPRESENTANTE LEGAL ${index + 1}:`, { continued: false })
        .font('Helvetica')
        .fontSize(10)
        .text(`Nome: ${rep.nome}`)
        .text(`CPF: ${rep.cpf}`)
        .text(`Email: ${rep.email}`)
        .text(`Cargo: ${rep.cargo || 'Não informado'}`)
        .moveDown();
    });
  }

  private addContractContent(doc: PDFKit.PDFDocument, data: ContractGenerationData) {
    const { contractDetails } = data;

    doc
      .addPage()
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('CLÁUSULA PRIMEIRA - DO OBJETO', { continued: false })
      .moveDown(0.5);

    doc
      .fontSize(10)
      .font('Helvetica')
      .text(
        'O presente contrato tem por objeto a prestação de serviços de saúde e bem-estar, ' +
          'conforme as condições estabelecidas neste instrumento.',
        { align: 'justify' }
      )
      .moveDown();

    doc
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('CLÁUSULA SEGUNDA - DAS CONDIÇÕES', { continued: false })
      .moveDown(0.5);

    doc
      .fontSize(10)
      .font('Helvetica')
      .text(`Quantidade Potencial de Vidas: ${contractDetails.quantidadePotencialVidas}`)
      .text(`Total de Vidas Prometidas: ${contractDetails.totalVidasPrometidas}`)
      .text(`Cashback: ${contractDetails.cashback}`)
      .moveDown();

    if (contractDetails.cronogramaImplantacao) {
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('CLÁUSULA TERCEIRA - CRONOGRAMA DE IMPLANTAÇÃO', { continued: false })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font('Helvetica')
        .text(contractDetails.cronogramaImplantacao, { align: 'justify' })
        .moveDown();
    }

    doc
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('CLÁUSULA QUARTA - DAS DISPOSIÇÕES GERAIS', { continued: false })
      .moveDown(0.5);

    doc
      .fontSize(10)
      .font('Helvetica')
      .text(
        'As partes se comprometem a cumprir todas as cláusulas estabelecidas neste contrato, ' +
          'bem como as legislações vigentes aplicáveis ao objeto deste instrumento.',
        { align: 'justify' }
      )
      .moveDown();
  }

  private addSignatureSection(doc: PDFKit.PDFDocument, representatives: RepresentativeData[]) {
    doc.addPage();

    doc
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('ASSINATURAS', { align: 'center' })
      .moveDown(2);

    const currentDate = new Date().toLocaleDateString('pt-BR');
    doc
      .fontSize(10)
      .font('Helvetica')
      .text(`São Paulo, ${currentDate}`, { align: 'center' })
      .moveDown(3);

    representatives.forEach((rep, index) => {
      doc
        .fontSize(10)
        .text('_'.repeat(50), { align: 'center' })
        .moveDown(0.5)
        .text(rep.nome, { align: 'center' })
        .text(`CPF: ${rep.cpf}`, { align: 'center' })
        .text(`${rep.cargo || 'Representante Legal'}`, { align: 'center' })
        .moveDown(2);
    });
  }

  async deleteContract(filePath: string): Promise<void> {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        logger.info('Contrato deletado', { filePath });
      }
    } catch (error: any) {
      logger.error('Erro ao deletar contrato', { filePath, error: error.message });
    }
  }
}

export default new ContractGeneratorService();
