import React, { useState } from 'react';
import { useHubSpot } from '../../hooks/useHubSpot';

export function HubSpotConfig() {
  const {
    config,
    isLoadingConfig,
    saveConfig,
    isSavingConfig,
    testConnection,
    isTesting,
  } = useHubSpot();

  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey) {
      alert('Informe a API Key do HubSpot');
      return;
    }

    saveConfig(apiKey, {
      onSuccess: () => {
        setApiKey('');
      },
    });
  };

  const handleTest = () => {
    testConnection();
  };

  return (
    <div className="space-y-6">
      {/* Info */}
      <div className="bg-orange-50 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-orange-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-orange-800">
              Sobre a Integração HubSpot
            </h3>
            <div className="mt-2 text-sm text-orange-700">
              <p className="mb-2">
                Configure sua API Key do HubSpot para habilitar a exportação de
                dados de CNPJ diretamente para o CRM.
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  A API Key é criptografada e armazenada de forma segura
                </li>
                <li>
                  Você pode criar empresas e contatos automaticamente
                </li>
                <li>
                  Opcionalmente criar deals em pipelines específicos
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Current Status */}
      {isLoadingConfig ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Status da Configuração
          </h3>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div
                className={`h-3 w-3 rounded-full mr-3 ${
                  config?.configured ? 'bg-green-500' : 'bg-red-500'
                }`}
              ></div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {config?.configured
                    ? 'HubSpot Configurado'
                    : 'HubSpot Não Configurado'}
                </p>
                <p className="text-sm text-gray-500">
                  {config?.configured
                    ? 'Integração ativa e pronta para uso'
                    : 'Configure sua API Key para habilitar a integração'}
                </p>
              </div>
            </div>

            {config?.configured && (
              <button
                onClick={handleTest}
                disabled={isTesting}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
              >
                {isTesting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-700"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Testando...
                  </>
                ) : (
                  <>
                    <svg
                      className="mr-2 h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Testar Conexão
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Configuration Form */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {config?.configured
            ? 'Atualizar API Key'
            : 'Configurar API Key'}
        </h3>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              HubSpot API Key (Private App Token)
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="pat-na1-********-****-****-****-************"
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                disabled={isSavingConfig}
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showApiKey ? (
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                )}
              </button>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Obtenha sua API Key em: HubSpot → Settings → Integrations →
              Private Apps
            </p>
          </div>

          <button
            type="submit"
            disabled={isSavingConfig}
            className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSavingConfig ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Salvando...
              </>
            ) : (
              <>
                <svg
                  className="mr-2 h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                  />
                </svg>
                {config?.configured ? 'Atualizar API Key' : 'Salvar API Key'}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Como obter sua API Key do HubSpot
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
          <li>Acesse sua conta HubSpot</li>
          <li>Vá em Settings (ícone de engrenagem no topo)</li>
          <li>No menu lateral, procure por "Integrations" → "Private Apps"</li>
          <li>Clique em "Create a private app"</li>
          <li>
            Configure as seguintes permissões:
            <ul className="list-disc list-inside ml-6 mt-1 space-y-1">
              <li>CRM → Companies: Read & Write</li>
              <li>CRM → Contacts: Read & Write</li>
              <li>CRM → Deals: Read & Write (opcional, para criar negócios)</li>
            </ul>
          </li>
          <li>Copie o token gerado (começa com "pat-na1-...")</li>
          <li>Cole o token no campo acima e salve</li>
        </ol>
      </div>
    </div>
  );
}
