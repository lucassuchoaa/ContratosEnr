import React, { useState } from 'react';
import { ContractResponse, ClickSignSendResponse } from '../../../shared/types';
import { contractService } from '../services/api';
import { FileText, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface ContractPreviewProps {
  contract: ContractResponse;
  onSendSuccess: (response: ClickSignSendResponse) => void;
}

export const ContractPreview: React.FC<ContractPreviewProps> = ({
  contract,
  onSendSuccess,
}) => {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [customMessage, setCustomMessage] = useState('');

  const handleSend = async () => {
    setSending(true);
    setError('');

    try {
      const response = await contractService.sendToClickSign({
        contractIds: [contract.id],
        customMessage: customMessage || undefined,
      });

      if (response.success && response.contracts.length > 0) {
        onSendSuccess(response);
      } else if (response.errors && response.errors.length > 0) {
        setError(response.errors[0].error);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao enviar contrato');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6">
        <FileText className="w-6 h-6 text-primary-600" />
        <h2 className="text-2xl font-bold">Contrato Gerado</h2>
      </div>

      <div className="space-y-6">
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-green-900">
              {contract.documents && contract.documents.length > 1
                ? `${contract.documents.length} documentos gerados com sucesso!`
                : 'Contrato gerado com sucesso!'}
            </p>
            <p className="text-sm text-green-700 mt-1">
              ID: {contract.id}
            </p>
            <p className="text-sm text-green-700">
              Criado em: {new Date(contract.createdAt).toLocaleString('pt-BR')}
            </p>
          </div>
        </div>

        {contract.documents && contract.documents.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Documentos Gerados</h3>
            <div className="space-y-2">
              {contract.documents.map((doc, index) => (
                <div
                  key={doc.id || index}
                  className="p-3 border rounded-lg flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="font-medium text-sm">
                        {doc.templateName || `Documento ${index + 1}`}
                      </p>
                      <p className="text-xs text-gray-500">{doc.fileName}</p>
                    </div>
                  </div>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 className="font-semibold mb-3">Enviar para Assinatura</h3>

          <div className="space-y-4">
            <div>
              <label className="label">Mensagem Personalizada (Opcional)</label>
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="input resize-none"
                rows={4}
                placeholder="Digite uma mensagem personalizada para os signatários..."
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <p className="text-red-700">{error}</p>
              </div>
            )}

            <button
              onClick={handleSend}
              disabled={sending || contract.status !== 'draft'}
              className="btn btn-primary w-full flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Enviar para ClickSign
                </>
              )}
            </button>

            {contract.status !== 'draft' && (
              <p className="text-sm text-gray-600 text-center">
                Status atual: {contract.status}
              </p>
            )}
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold mb-2">Informações do Contrato</h3>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-gray-600">Status:</dt>
            <dd className="font-medium capitalize">{contract.status}</dd>

            {contract.clicksignDocumentKey && (
              <>
                <dt className="text-gray-600">Documento ClickSign:</dt>
                <dd className="font-mono text-xs">{contract.clicksignDocumentKey}</dd>
              </>
            )}

            {contract.signedDocumentUrl && (
              <>
                <dt className="text-gray-600">Documento Assinado:</dt>
                <dd className="text-green-600">Disponível</dd>
              </>
            )}

            {contract.hubspotDealId && (
              <>
                <dt className="text-gray-600">HubSpot Deal ID:</dt>
                <dd className="font-mono text-xs">{contract.hubspotDealId}</dd>
              </>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
};
