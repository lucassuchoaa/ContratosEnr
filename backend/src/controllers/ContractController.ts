import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import ContractGeneratorService from '../services/ContractGeneratorService';
import DocumentService from '../services/DocumentService';
import ClickSignService from '../services/ClickSignService';
import HubSpotService from '../services/HubSpotService';
import { createContractSchema, clicksignSendSchema } from '../utils/validators';
import logger from '../utils/logger';
import { CreateContractRequest, ClickSignSendRequest } from '../../../shared/types';

const prisma = new PrismaClient();

class ContractController {
  async create(req: Request, res: Response) {
    try {
      const data: CreateContractRequest = req.body;

      // Validação
      const { error, value } = createContractSchema.validate(data);
      if (error) {
        return res.status(400).json({
          error: 'Dados inválidos',
          message: error.details[0].message,
        });
      }

      // Criar ou atualizar empresa
      const company = await prisma.company.upsert({
        where: { cnpj: data.company.cnpj },
        update: data.company,
        create: data.company,
      });

      // Criar representantes
      await prisma.representative.deleteMany({
        where: { companyId: company.id },
      });

      await prisma.representative.createMany({
        data: data.representatives.map((rep) => ({
          ...rep,
          companyId: company.id,
        })),
      });

      // Criar contrato
      const contract = await prisma.contract.create({
        data: {
          companyId: company.id,
          templateType: data.contractDetails.templateType || 'multiple',
          quantidadePotencialVidas: Number(data.contractDetails.quantidadePotencialVidas),
          totalVidasPrometidas: Number(data.contractDetails.totalVidasPrometidas),
          cashback: data.contractDetails.cashback,
          cronogramaImplantacao: data.contractDetails.cronogramaImplantacao || null,
          representativesData: JSON.stringify(data.representatives),
          status: 'draft',
        },
      });

      // Gerar documentos usando templates selecionados
      let documents: any[] = [];
      if (data.contractDetails.selectedTemplates && data.contractDetails.selectedTemplates.length > 0) {
        // Usar sistema de templates múltiplos
        documents = await DocumentService.generateMultipleDocuments(
          data.contractDetails.selectedTemplates,
          contract.id,
          {
            company: data.company,
            representatives: data.representatives,
            contract: data.contractDetails,
          }
        );
      } else {
        // Fallback: usar ContractGeneratorService antigo
        const filePath = await ContractGeneratorService.generateContract(
          {
            company: data.company,
            representatives: data.representatives,
            contractDetails: data.contractDetails,
          },
          contract.id
        );
        await prisma.contract.update({
          where: { id: contract.id },
          data: { localFilePath: filePath },
        });
        documents.push({ filePath, fileName: `contrato_${contract.id}.pdf` });
      }

      logger.info('Contrato criado com sucesso', { contractId: contract.id, documentsCount: documents.length });

      res.status(201).json({
        success: true,
        data: {
          id: contract.id,
          status: contract.status,
          documents,
          createdAt: contract.createdAt,
        },
      });
    } catch (error: any) {
      logger.error('Erro ao criar contrato', { error: error.message });

      res.status(500).json({
        error: 'Erro ao criar contrato',
        message: error.message,
      });
    }
  }

  async sendToClickSign(req: Request, res: Response) {
    try {
      const data: ClickSignSendRequest = req.body;

      // Validação
      const { error } = clicksignSendSchema.validate(data);
      if (error) {
        return res.status(400).json({
          error: 'Dados inválidos',
          message: error.details[0].message,
        });
      }

      const results = [];
      const errors = [];

      for (const contractId of data.contractIds) {
        try {
          // Buscar contrato
          const contract = await prisma.contract.findUnique({
            where: { id: contractId },
            include: {
              company: true,
            },
          });

          if (!contract) {
            errors.push({
              contractId,
              error: 'Contrato não encontrado',
            });
            continue;
          }

          if (!contract.localFilePath) {
            errors.push({
              contractId,
              error: 'Arquivo do contrato não encontrado',
            });
            continue;
          }

          // Upload documento para ClickSign
          const documentKey = await ClickSignService.uploadDocument(
            contract.localFilePath,
            `contrato_${contractId}.pdf`
          );

          // Buscar representantes
          const representatives: any[] = JSON.parse(contract.representativesData);

          // Criar signatários no ClickSign
          const signerKeys = [];
          for (const rep of representatives) {
            const signerKey = await ClickSignService.createSigner(
              rep.nome,
              rep.email,
              rep.cpf
            );
            signerKeys.push(signerKey);
          }

          // Criar lista de assinatura
          const listKey = await ClickSignService.createSignatureList(
            documentKey,
            signerKeys,
            data.customMessage
          );

          // Atualizar contrato
          await prisma.contract.update({
            where: { id: contractId },
            data: {
              clicksignDocumentKey: documentKey,
              clicksignRequestKey: listKey,
              status: 'sent',
              sentAt: new Date(),
            },
          });

          results.push({
            contractId,
            clicksignDocumentKey: documentKey,
            clicksignRequestKey: listKey,
            signatureUrl: ClickSignService.getSignatureUrl(documentKey),
          });

          logger.info('Contrato enviado para ClickSign', { contractId, documentKey });
        } catch (error: any) {
          logger.error('Erro ao enviar contrato para ClickSign', {
            contractId,
            error: error.message,
          });

          errors.push({
            contractId,
            error: error.message,
          });
        }
      }

      res.json({
        success: results.length > 0,
        contracts: results,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error: any) {
      logger.error('Erro ao processar envio para ClickSign', { error: error.message });

      res.status(500).json({
        error: 'Erro ao processar envio',
        message: error.message,
      });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const contracts = await prisma.contract.findMany({
        include: {
          company: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      res.json({
        success: true,
        data: contracts,
      });
    } catch (error: any) {
      logger.error('Erro ao listar contratos', { error: error.message });

      res.status(500).json({
        error: 'Erro ao listar contratos',
        message: error.message,
      });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const contract = await prisma.contract.findUnique({
        where: { id },
        include: {
          company: true,
        },
      });

      if (!contract) {
        return res.status(404).json({
          error: 'Contrato não encontrado',
        });
      }

      res.json({
        success: true,
        data: contract,
      });
    } catch (error: any) {
      logger.error('Erro ao buscar contrato', { error: error.message });

      res.status(500).json({
        error: 'Erro ao buscar contrato',
        message: error.message,
      });
    }
  }
}

export default new ContractController();
