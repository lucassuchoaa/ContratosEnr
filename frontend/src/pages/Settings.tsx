import { useEffect, useState } from 'react';
import {
  Key,
  Link,
  FileText,
  Upload,
  Trash2,
  AlertCircle,
  CheckCircle,
  Power,
  PowerOff,
  RefreshCcw,
  Loader2,
  Info,
} from 'lucide-react';
import axios from 'axios';

interface ApiSettingsResponse {
  brasilApi: { baseUrl: string };
  google: { configured: boolean; searchEngineId: string | null };
  clicksign: { configured: boolean; baseUrl: string };
  hubspot: { configured: boolean };
}

interface IntegrationStatus {
  id: string;
  name: string;
  description: string;
  connected: boolean;
  lastSuccessAt?: string | null;
  lastErrorAt?: string | null;
  lastErrorMessage?: string | null;
}

interface ContractTemplate {
  id: string;
  name: string;
  description: string | null;
  templateType: string;
  fileName: string;
  fileSize: number;
  variables: string[];
  isActive: boolean;
  createdAt: string;
}

interface Variable {
  name: string;
  description: string;
  example: string;
}

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@ContractApp:token');
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const REMOVE_TOKEN = '__REMOVE__';

type TabId = 'apis' | 'integrations' | 'documents';

export function Settings() {
  const [activeTab, setActiveTab] = useState<TabId>('apis');

  const [apiSettings, setApiSettings] = useState<ApiSettingsResponse | null>(null);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiSaving, setApiSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [apiForm, setApiForm] = useState({
    brasilApiBaseUrl: '',
    googleApiKey: '',
    googleSearchEngineId: '',
    clicksignApiKey: '',
    clicksignBaseUrl: '',
    hubspotApiKey: '',
  });

  const [removeFlags, setRemoveFlags] = useState({
    google: false,
    clicksign: false,
    hubspot: false,
  });

  const [integrations, setIntegrations] = useState<IntegrationStatus[]>([]);
  const [integrationsLoading, setIntegrationsLoading] = useState(true);
  const [integrationsError, setIntegrationsError] = useState<string | null>(null);
  const [hubspotTestResult, setHubspotTestResult] = useState<string | null>(null);
  const [hubspotTesting, setHubspotTesting] = useState(false);

  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [templatesError, setTemplatesError] = useState<string | null>(null);

  const [variables, setVariables] = useState<Variable[]>([]);
  const [variablesLoading, setVariablesLoading] = useState(true);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    description: '',
    templateType: '',
    file: null as File | null,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    loadApiSettings();
    loadIntegrations();
    loadTemplates();
    loadVariables();
  }, []);

  const loadApiSettings = async () => {
    try {
      setApiLoading(true);
      setApiError(null);
      const { data } = await api.get<ApiSettingsResponse>('/settings/apis');
      setApiSettings(data);
      setApiForm({
        brasilApiBaseUrl: data.brasilApi.baseUrl,
        googleApiKey: '',
        googleSearchEngineId: data.google.searchEngineId || '',
        clicksignApiKey: '',
        clicksignBaseUrl: data.clicksign.baseUrl,
        hubspotApiKey: '',
      });
      setRemoveFlags({ google: false, clicksign: false, hubspot: false });
    } catch (error: any) {
      console.error(error);
      setApiError(
        error.response?.data?.error || 'Não foi possível carregar as configurações de API.'
      );
    } finally {
      setApiLoading(false);
    }
  };

  const loadIntegrations = async () => {
    try {
      setIntegrationsLoading(true);
      setIntegrationsError(null);
      const { data } = await api.get<{ services: IntegrationStatus[] }>('/settings/integrations');
      setIntegrations(data.services);
    } catch (error: any) {
      console.error(error);
      setIntegrationsError(
        error.response?.data?.error || 'Não foi possível carregar o status das integrações.'
      );
    } finally {
      setIntegrationsLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      setTemplatesLoading(true);
      setTemplatesError(null);
      const { data } = await api.get<ContractTemplate[]>('/admin/templates');
      setTemplates(data);
    } catch (error: any) {
      console.error(error);
      if (error.response?.status === 401) {
        setTemplatesError(
          'Você precisa estar autenticado para gerenciar templates. Faça login na área administrativa.'
        );
      } else {
        setTemplatesError(error.response?.data?.error || 'Não foi possível carregar os templates.');
      }
    } finally {
      setTemplatesLoading(false);
    }
  };

  const loadVariables = async () => {
    try {
      setVariablesLoading(true);
      const { data } = await api.get<Variable[]>('/variables');
      setVariables(data);
    } catch (error) {
      console.error(error);
    } finally {
      setVariablesLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof apiForm, value: string) => {
    setApiForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'googleApiKey' && removeFlags.google) {
      setRemoveFlags((prev) => ({ ...prev, google: false }));
    }
    if (field === 'clicksignApiKey' && removeFlags.clicksign) {
      setRemoveFlags((prev) => ({ ...prev, clicksign: false }));
    }
    if (field === 'hubspotApiKey' && removeFlags.hubspot) {
      setRemoveFlags((prev) => ({ ...prev, hubspot: false }));
    }
  };

  const toggleRemoveFlag = (service: 'google' | 'clicksign' | 'hubspot') => {
    setRemoveFlags((prev) => ({ ...prev, [service]: !prev[service] }));
    setApiForm((prev) => ({ ...prev, [`${service}ApiKey`]: '' } as typeof prev));
  };

  const handleSaveApis = async () => {
    if (!apiSettings) return;

    try {
      setApiSaving(true);
      setApiError(null);

      const payload: Record<string, string> = {};

      if (
        apiForm.brasilApiBaseUrl &&
        apiForm.brasilApiBaseUrl !== apiSettings.brasilApi.baseUrl
      ) {
        payload.brasilApiBaseUrl = apiForm.brasilApiBaseUrl;
      }

      if (
        apiForm.googleSearchEngineId !== apiSettings.google.searchEngineId &&
        apiForm.googleSearchEngineId !== undefined
      ) {
        payload.googleSearchEngineId = apiForm.googleSearchEngineId;
      }

      if (apiForm.clicksignBaseUrl && apiForm.clicksignBaseUrl !== apiSettings.clicksign.baseUrl) {
        payload.clicksignBaseUrl = apiForm.clicksignBaseUrl;
      }

      if (apiForm.googleApiKey.trim()) {
        payload.googleApiKey = apiForm.googleApiKey.trim();
      } else if (removeFlags.google && apiSettings.google.configured) {
        payload.googleApiKey = REMOVE_TOKEN;
      }

      if (apiForm.clicksignApiKey.trim()) {
        payload.clicksignApiKey = apiForm.clicksignApiKey.trim();
      } else if (removeFlags.clicksign && apiSettings.clicksign.configured) {
        payload.clicksignApiKey = REMOVE_TOKEN;
      }

      if (apiForm.hubspotApiKey.trim()) {
        payload.hubspotApiKey = apiForm.hubspotApiKey.trim();
      } else if (removeFlags.hubspot && apiSettings.hubspot.configured) {
        payload.hubspotApiKey = REMOVE_TOKEN;
      }

      await api.put('/settings/apis', payload);
      await loadApiSettings();
      await loadIntegrations();
    } catch (error: any) {
      console.error(error);
      setApiError(
        error.response?.data?.error || 'Não foi possível salvar as configurações. Tente novamente.'
      );
    } finally {
      setApiSaving(false);
    }
  };

  const handleHubspotTest = async () => {
    try {
      setHubspotTesting(true);
      setHubspotTestResult(null);
      const { data } = await api.post('/hubspot/test');
      setHubspotTestResult(
        data.success
          ? `Conexão bem-sucedida. Pipelines encontrados: ${data.pipelinesCount ?? 0}`
          : 'Não foi possível validar a conexão.'
      );
    } catch (error: any) {
      console.error(error);
      setHubspotTestResult(
        error.response?.data?.error || 'Erro ao testar a conexão com o HubSpot.'
      );
    } finally {
      setHubspotTesting(false);
      await loadIntegrations();
    }
  };

  const handleTemplateUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!uploadForm.file) {
      setUploadError('Selecione um arquivo DOCX para enviar.');
      return;
    }
    if (!uploadForm.name || !uploadForm.templateType) {
      setUploadError('Informe o nome e o código do template.');
      return;
    }

    try {
      setUploading(true);
      setUploadError(null);

      const formData = new FormData();
      formData.append('file', uploadForm.file);
      formData.append('name', uploadForm.name);
      formData.append('description', uploadForm.description);
      formData.append('templateType', uploadForm.templateType);

      await api.post('/admin/templates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setShowUploadModal(false);
      setUploadForm({ name: '', description: '', templateType: '', file: null });
      await loadTemplates();
    } catch (error: any) {
      console.error(error);
      if (error.response?.status === 401) {
        setUploadError('Você precisa estar autenticado para enviar templates.');
      } else {
        setUploadError(error.response?.data?.error || 'Erro ao enviar o template.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleTemplateToggle = async (templateId: string) => {
    try {
      await api.patch(`/admin/templates/${templateId}/toggle`);
      await loadTemplates();
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.error || 'Erro ao atualizar o status do template.');
    }
  };

  const handleTemplateDelete = async (templateId: string, name: string) => {
    if (!confirm(`Tem certeza que deseja remover o template "${name}"?`)) return;
    try {
      await api.delete(`/admin/templates/${templateId}`);
      await loadTemplates();
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.error || 'Erro ao deletar o template.');
    }
  };

  const formatDateTime = (value?: string | null) => {
    if (!value) return 'Nunca';
    return new Date(value).toLocaleString('pt-BR');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-2">
          Centralize aqui a gestão das integrações e dos documentos utilizados na geração de contratos.
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 flex overflow-x-auto">
          <button
            onClick={() => setActiveTab('apis')}
            className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'apis'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Key size={18} />
            APIs
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'integrations'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Link size={18} />
            Integrações
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'documents'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText size={18} />
            Documentos
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'apis' && (
            <div className="space-y-6">
              {apiLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Carregando configurações...
                </div>
              ) : apiSettings ? (
                <>
                  {apiError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                      {apiError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-gray-900">BrasilAPI</h3>
                          <p className="text-sm text-gray-600">Consulta pública de dados de CNPJ.</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          Conectado
                        </span>
                      </div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Base URL</label>
                      <input
                        type="text"
                        value={apiForm.brasilApiBaseUrl}
                        onChange={(e) => handleInputChange('brasilApiBaseUrl', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">Google Custom Search</h3>
                          <p className="text-sm text-gray-600">Enriquecimento (LinkedIn, contatos).</p>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            apiSettings.google.configured
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {apiSettings.google.configured ? 'Configurado' : 'Não configurado'}
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            placeholder={
                              apiSettings.google.configured
                                ? 'Informe uma nova chave para atualizar'
                                : 'Digite a chave da API'
                            }
                            value={apiForm.googleApiKey}
                            onChange={(e) => handleInputChange('googleApiKey', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          {apiSettings.google.configured && (
                            <button
                              type="button"
                              onClick={() => toggleRemoveFlag('google')}
                              className={`px-3 py-2 rounded-lg border text-sm ${
                                removeFlags.google
                                  ? 'border-red-200 bg-red-50 text-red-700'
                                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              {removeFlags.google ? 'Cancelar' : 'Remover'}
                            </button>
                          )}
                        </div>
                        {removeFlags.google && (
                          <p className="text-xs text-red-600 mt-1">
                            A chave atual será removida ao salvar.
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Search Engine ID</label>
                        <input
                          type="text"
                          placeholder="Digite o CX (ID da engine)"
                          value={apiForm.googleSearchEngineId}
                          onChange={(e) => handleInputChange('googleSearchEngineId', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">ClickSign</h3>
                          <p className="text-sm text-gray-600">Assinatura eletrônica de contratos.</p>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            apiSettings.clicksign.configured
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {apiSettings.clicksign.configured ? 'Configurado' : 'Não configurado'}
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            placeholder={
                              apiSettings.clicksign.configured
                                ? 'Informe uma nova chave para atualizar'
                                : 'Digite a chave da API'
                            }
                            value={apiForm.clicksignApiKey}
                            onChange={(e) => handleInputChange('clicksignApiKey', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          {apiSettings.clicksign.configured && (
                            <button
                              type="button"
                              onClick={() => toggleRemoveFlag('clicksign')}
                              className={`px-3 py-2 rounded-lg border text-sm ${
                                removeFlags.clicksign
                                  ? 'border-red-200 bg-red-50 text-red-700'
                                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              {removeFlags.clicksign ? 'Cancelar' : 'Remover'}
                            </button>
                          )}
                        </div>
                        {removeFlags.clicksign && (
                          <p className="text-xs text-red-600 mt-1">
                            A chave atual será removida ao salvar.
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Base URL</label>
                        <input
                          type="text"
                          value={apiForm.clicksignBaseUrl}
                          onChange={(e) => handleInputChange('clicksignBaseUrl', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">HubSpot</h3>
                          <p className="text-sm text-gray-600">Exportação automática de contratos.</p>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            apiSettings.hubspot.configured
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {apiSettings.hubspot.configured ? 'Configurado' : 'Não configurado'}
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">API Key / Token</label>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            placeholder={
                              apiSettings.hubspot.configured
                                ? 'Informe uma nova chave para atualizar'
                                : 'Digite o token privado'
                            }
                            value={apiForm.hubspotApiKey}
                            onChange={(e) => handleInputChange('hubspotApiKey', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          {apiSettings.hubspot.configured && (
                            <button
                              type="button"
                              onClick={() => toggleRemoveFlag('hubspot')}
                              className={`px-3 py-2 rounded-lg border text-sm ${
                                removeFlags.hubspot
                                  ? 'border-red-200 bg-red-50 text-red-700'
                                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              {removeFlags.hubspot ? 'Cancelar' : 'Remover'}
                            </button>
                          )}
                        </div>
                        {removeFlags.hubspot && (
                          <p className="text-xs text-red-600 mt-1">
                            O token atual será removido ao salvar.
                          </p>
                        )}
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <button
                          type="button"
                          onClick={handleHubspotTest}
                          disabled={hubspotTesting}
                          className="flex items-center gap-2 px-3 py-2 text-sm border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-60"
                        >
                          {hubspotTesting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RefreshCcw className="w-4 h-4" />
                          )}
                          Testar conexão
                        </button>
                      </div>
                      {hubspotTestResult && (
                        <div className="bg-blue-50 border border-blue-200 text-blue-800 text-xs px-3 py-2 rounded">
                          {hubspotTestResult}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={handleSaveApis}
                      disabled={apiSaving}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {apiSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                      {apiSaving ? 'Salvando...' : 'Salvar configurações'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-sm text-gray-600">
                  Não foi possível carregar as configurações de API.
                </div>
              )}
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="space-y-4">
              {integrationsLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Carregando status das integrações...
                </div>
              ) : integrationsError ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                  {integrationsError}
                </div>
              ) : integrations.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center text-gray-600">
                  Nenhuma integração configurada ainda.
                </div>
              ) : (
                integrations.map((integration) => (
                  <div key={integration.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                        <p className="text-sm text-gray-600">{integration.description}</p>
                      </div>
                      <span
                        className={`flex items-center gap-2 px-3 py-1 text-xs font-medium rounded-full ${
                          integration.connected
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {integration.connected ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Conectado
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3 h-3" />
                            Desconectado
                          </>
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm text-gray-600">
                      <div>
                        <p className="font-medium text-gray-800">Último sucesso</p>
                        <p>{formatDateTime(integration.lastSuccessAt)}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">Último erro</p>
                        <p>{formatDateTime(integration.lastErrorAt)}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">Detalhes</p>
                        <p>
                          {integration.lastErrorMessage
                            ? integration.lastErrorMessage
                            : 'Sem falhas registradas.'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Templates de documentos</h2>
                  <p className="text-sm text-gray-600">
                    Faça upload de modelos em DOCX e utilize as variáveis disponíveis para gerar contratos dinâmicos.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowUploadModal(true);
                    setUploadForm({ name: '', description: '', templateType: '', file: null });
                    setUploadError(null);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Novo template
                </button>
              </div>

              {templatesLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Carregando templates...
                </div>
              ) : templatesError ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800 flex gap-2">
                  <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{templatesError}</span>
                </div>
              ) : templates.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center text-gray-600">
                  Nenhum template cadastrado ainda.
                </div>
              ) : (
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900">Nome</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900">Código</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900">Variáveis detectadas</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900">Arquivo</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900">Status</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {templates.map((template) => (
                        <tr key={template.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{template.name}</div>
                            {template.description && (
                              <p className="text-xs text-gray-600">{template.description}</p>
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                            {template.templateType}
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {template.variables.length > 0 ? (
                              <span className="text-xs text-gray-700">
                                {template.variables.slice(0, 4).join(', ')}
                                {template.variables.length > 4 && '...'}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-500">Nenhuma variável detectada</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-500">
                            <div>{template.fileName}</div>
                            <div>{formatFileSize(template.fileSize)}</div>
                          </td>
                          <td className="px-6 py-4">
                            {template.isActive ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                                <Power className="w-3 h-3" />
                                Ativo
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                                <PowerOff className="w-3 h-3" />
                                Inativo
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleTemplateToggle(template.id)}
                                className="text-gray-600 hover:text-blue-600 transition-colors"
                                title={template.isActive ? 'Desativar template' : 'Ativar template'}
                              >
                                {template.isActive ? (
                                  <PowerOff className="w-4 h-4" />
                                ) : (
                                  <Power className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => handleTemplateDelete(template.id, template.name)}
                                className="text-gray-600 hover:text-red-600 transition-colors"
                                title="Excluir template"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Variáveis disponíveis</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Utilize as chaves abaixo nos documentos (ex: <code>{'{{razaoSocial}}'}</code>) para que sejam preenchidas automaticamente durante a geração do contrato.
                </p>
                {variablesLoading ? (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Carregando variáveis...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {variables.map((variable) => (
                      <div
                        key={variable.name}
                        className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                      >
                        <div className="text-sm font-mono text-blue-700">{variable.name}</div>
                        <div className="text-sm text-gray-700">{variable.description}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Exemplo: <span className="font-mono">{variable.example}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Novo template</h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded mb-3">
                {uploadError}
              </div>
            )}

            <form onSubmit={handleTemplateUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do template
                </label>
                <input
                  type="text"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Proposta Comercial"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Código interno
                </label>
                <input
                  type="text"
                  value={uploadForm.templateType}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, templateType: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder="Ex: proposta_comercial"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição (opcional)
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="Breve descrição do template"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Arquivo DOCX
                </label>
                <input
                  type="file"
                  accept=".docx"
                  onChange={(e) =>
                    setUploadForm((prev) => ({
                      ...prev,
                      file: e.target.files?.[0] || null,
                    }))
                  }
                  required
                  className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Utilize variáveis no formato <code className="font-mono">{'{{chave}}'}</code> para preenchimento automático.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
                >
                  {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {uploading ? 'Enviando...' : 'Enviar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
