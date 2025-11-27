import React from 'react';
import { ClickSignSendResponse } from '../../../shared/types';
import { CheckCircle, ExternalLink, RefreshCw } from 'lucide-react';

interface SuccessScreenProps {
  sendResponse: ClickSignSendResponse;
  onNewContract: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  sendResponse,
  onNewContract,
}) => {
  return (
    <div className="card max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Contrato Enviado com Sucesso!
        </h2>
        <p className="text-gray-600">
          O contrato foi enviado para assinatura via ClickSign
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-lg mb-4">Links de Assinatura</h3>

          {sendResponse.contracts.map((contract, index) => (
            <div key={contract.contractId} className="mb-4 last:mb-0">
              <p className="text-sm text-gray-600 mb-2">
                Contrato #{index + 1}
              </p>
              <a
                href={contract.signatureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
              >
                {contract.signatureUrl}
                <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-xs text-gray-500 mt-1 font-mono">
                Document Key: {contract.clicksignDocumentKey}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold mb-2">Próximos Passos</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
            <li>Os signatários receberão um email do ClickSign com o link para assinar</li>
            <li>Após todas as assinaturas, o contrato será automaticamente enviado para o HubSpot</li>
            <li>O documento assinado ficará disponível no deal correspondente ao CNPJ</li>
          </ol>
        </div>

        {sendResponse.errors && sendResponse.errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="font-semibold text-red-900 mb-2">Avisos</h4>
            <ul className="space-y-1 text-sm text-red-700">
              {sendResponse.errors.map((error, index) => (
                <li key={index}>
                  Contrato {error.contractId}: {error.error}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-center pt-4">
          <button
            onClick={onNewContract}
            className="btn btn-primary flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Criar Novo Contrato
          </button>
        </div>
      </div>
    </div>
  );
};
