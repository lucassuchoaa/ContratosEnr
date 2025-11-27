import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import ClickSignService from '../services/ClickSignService';
import HubSpotService from '../services/HubSpotService';
import logger from '../utils/logger';
import fs from 'fs';
import path from 'path';
import config from '../config';

const prisma = new PrismaClient();

class WebhookController {
  async clicksign(req: Request, res: Response) {
    try {
      const event = req.body;

      logger.info('Webhook recebido do ClickSign', { event });

      // Processar apenas eventos de documento finalizado/assinado
      if (event.event === 'document.signed' || event.event === 'close') {
        const documentKey = event.document?.key;

        if (!documentKey) {
          logger.warn('Webhook sem document key', { event });
          return res.status(400).json({ error: 'Document key não encontrado' });
        }

        // Verificar status do documento no ClickSign antes de processar
        let documentStatus;
        try {
          documentStatus = await ClickSignService.getDocumentStatus(documentKey);
          logger.info('Status do documento verificado', { documentKey, status: documentStatus.status });
        } catch (error: any) {
          logger.error('Erro ao verificar status do documento', { documentKey, error: error.message });
          // Continuar mesmo se não conseguir verificar (pode ser que o documento já esteja assinado)
        }

        // Buscar contrato pelo document key (sistema novo - ContractDocument)
        let contractDocument = await prisma.contractDocument.findFirst({
          where: { clicksignDocumentKey: documentKey },
          include: {
            contract: {
              include: {
                company: true,
                documents: true, // Buscar todos os documentos do contrato
              },
            },
          },
        });

        // Fallback: buscar pelo sistema antigo (localFilePath)
        let contract = contractDocument
          ? contractDocument.contract
          : await prisma.contract.findFirst({
              where: { clicksignDocumentKey: documentKey },
              include: {
                company: true,
                documents: true,
              },
            });

        if (!contract) {
          logger.warn('Contrato não encontrado para document key', { documentKey });
          return res.status(404).json({ error: 'Contrato não encontrado' });
        }

        try {
          // Atualizar status do documento individual (se for sistema novo)
          if (contractDocument) {
            await prisma.contractDocument.update({
              where: { id: contractDocument.id },
              data: {
                clicksignStatus: 'signed',
              },
            });
          }

          // Verificar se TODOS os documentos do contrato foram assinados
          const allDocuments = contract.documents || [];
          const documentsWithClickSign = allDocuments.filter((d) => d.clicksignDocumentKey);
          
          let allSigned = false;
          
          if (documentsWithClickSign.length === 0) {
            // Sistema antigo - apenas um documento
            allSigned = true;
          } else {
            // Sistema novo - verificar todos os documentos
            allSigned = true; // Começar assumindo que todos estão assinados
            for (const doc of documentsWithClickSign) {
              try {
                const docStatus = await ClickSignService.getDocumentStatus(doc.clicksignDocumentKey!);
                // Verificar se o documento está finalizado (closed ou signed e com finished_at)
                const isFinished = 
                  docStatus.status === 'closed' || 
                  (docStatus.status === 'signed' && docStatus.finished_at !== null) ||
                  docStatus.finished_at !== null;
                
                if (!isFinished) {
                  allSigned = false;
                  logger.info('Nem todos os documentos foram assinados ainda', {
                    contractId: contract.id,
                    documentKey: doc.clicksignDocumentKey,
                    status: docStatus.status,
                    finishedAt: docStatus.finished_at,
                  });
                  break;
                }
              } catch (error: any) {
                logger.warn('Erro ao verificar status de documento', {
                  documentKey: doc.clicksignDocumentKey,
                  error: error.message,
                });
                // Se não conseguir verificar, considerar como não assinado
                allSigned = false;
                break;
              }
            }
          }

          // Se nem todos foram assinados, apenas atualizar o documento atual e aguardar
          if (!allSigned) {
            logger.info('Aguardando assinatura de todos os documentos', {
              contractId: contract.id,
              documentsTotal: documentsWithClickSign.length,
            });
            
            // Sempre responder 200 OK para o ClickSign
            return res.status(200).json({ 
              success: true,
              message: 'Documento processado, aguardando outros documentos',
            });
          }

          // TODOS os documentos foram assinados - processar completamente
          logger.info('Todos os documentos foram assinados, processando contrato completo', {
            contractId: contract.id,
            documentsCount: documentsWithClickSign.length || 1,
          });

          // Baixar todos os documentos assinados
          const signedDocuments: Array<{ buffer: Buffer; filename: string }> = [];

          if (documentsWithClickSign.length > 0) {
            // Sistema novo: baixar todos os documentos
            for (const doc of documentsWithClickSign) {
              try {
                const signedBuffer = await ClickSignService.downloadSignedDocument(doc.clicksignDocumentKey!);
                const template = await prisma.contractTemplate.findUnique({
                  where: { id: doc.templateId },
                });
                const filename = `${template?.name || 'Documento'}_${contract.id}.pdf`;
                
                signedDocuments.push({
                  buffer: signedBuffer,
                  filename,
                });

                logger.info('Documento assinado baixado', {
                  contractId: contract.id,
                  documentId: doc.id,
                  filename,
                });
              } catch (error: any) {
                logger.error('Erro ao baixar documento assinado', {
                  contractId: contract.id,
                  documentId: doc.id,
                  error: error.message,
                });
              }
            }
          } else {
            // Sistema antigo: baixar único documento
            const signedBuffer = await ClickSignService.downloadSignedDocument(documentKey);
            signedDocuments.push({
              buffer: signedBuffer,
              filename: `Contrato_Assinado_${contract.company.razaoSocial}_${contract.id}.pdf`,
            });
          }

          // Enviar todos os documentos para o HubSpot
          try {
            const dealId = await HubSpotService.findDealByCNPJ(contract.company.cnpj);

            if (dealId) {
              // Enviar cada documento para o HubSpot
              for (const signedDoc of signedDocuments) {
                await HubSpotService.uploadFileToDeal(
                  dealId,
                  signedDoc.buffer,
                  signedDoc.filename
                );
              }

              // Atualizar propriedade do deal
              await HubSpotService.updateDealProperty(dealId, {
                contrato_assinado: 'Sim',
                data_assinatura_contrato: new Date().toISOString(),
              });

              // Atualizar contrato com deal ID
              await prisma.contract.update({
                where: { id: contract.id },
                data: {
                  hubspotDealId: dealId,
                  status: 'completed',
                  signedAt: new Date(),
                },
              });

              logger.info('Todos os documentos enviados para HubSpot', {
                contractId: contract.id,
                dealId,
                documentsCount: signedDocuments.length,
              });
            } else {
              logger.warn('Deal não encontrado no HubSpot', {
                contractId: contract.id,
                cnpj: contract.company.cnpj,
              });

              // Mesmo sem deal, marcar como signed
              await prisma.contract.update({
                where: { id: contract.id },
                data: {
                  status: 'signed',
                  signedAt: new Date(),
                },
              });
            }
          } catch (hubspotError: any) {
            logger.error('Erro ao enviar para HubSpot', {
              contractId: contract.id,
              error: hubspotError.message,
            });

            // Marcar como signed mesmo com erro no HubSpot
            await prisma.contract.update({
              where: { id: contract.id },
              data: {
                status: 'signed',
                signedAt: new Date(),
              },
            });
          }
        } catch (error: any) {
          logger.error('Erro ao processar documento assinado', {
            contractId: contract.id,
            error: error.message,
          });

          await prisma.contract.update({
            where: { id: contract.id },
            data: { status: 'error' },
          });
        }
      }

      // Sempre responder 200 OK para o ClickSign
      res.status(200).json({ success: true });
    } catch (error: any) {
      logger.error('Erro ao processar webhook do ClickSign', { error: error.message });

      // Mesmo com erro, responder 200 para evitar reenvios
      res.status(200).json({ success: false, error: error.message });
    }
  }
}

export default new WebhookController();
