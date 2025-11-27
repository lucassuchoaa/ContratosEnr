import React, { useState } from 'react';
import { useHubSpot } from '../../hooks/useHubSpot';
import toast from 'react-hot-toast';

export function HubSpotConfig() {
  const { config, isLoadingConfig, saveConfig, testConnection, isTestingConnection } = useHubSpot();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      toast.error('Digite a API Key');
      return;
    }
    saveConfig(apiKey);
    toast.success('Configuração salva!');
    setApiKey('');
  };

  const handleTest = () => {
    testConnection(undefined, {
      onSuccess: () => toast.success('Conexão com HubSpot OK!'),
      onError: () => toast.error('Erro ao conectar com HubSpot'),
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-orange-50 p-4 rounded-lg">
        <h4 className="font-medium text-orange-900">Configuração HubSpot</h4>
        <p className="text-sm text-orange-800 mt-1">
          Configure sua API Key do HubSpot para exportar dados de CNPJs diretamente para sua conta.
        </p>
      </div>

      {config ? (
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-green-900">✓ HubSpot Configurado</p>
              <p className="text-sm text-green-800">API Key ativa e pronta para uso</p>
            </div>
            <button
              onClick={handleTest}
              disabled={isTestingConnection}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              {isTestingConnection ? 'Testando...' : 'Testar Conexão'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">⚠️ HubSpot não configurado. Adicione sua API Key abaixo.</p>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            API Key do HubSpot
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md pr-12"
              placeholder="Digite sua API Key"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Encontre sua API Key em: Settings → Integrations → API Key
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700"
        >
          Salvar Configuração
        </button>
      </form>

      <div className="p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Como usar:</h4>
        <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
          <li>Obtenha sua API Key no HubSpot</li>
          <li>Cole a API Key acima e salve</li>
          <li>Teste a conexão clicando em "Testar Conexão"</li>
          <li>Após configurado, você poderá exportar consultas diretamente para o HubSpot</li>
        </ol>
      </div>
    </div>
  );
}
