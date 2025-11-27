import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, AlertCircle, CheckCircle, Building2, Briefcase } from 'lucide-react';

interface HubSpotExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any[];
  onSuccess?: () => void;
}

export function HubSpotExportModal({ isOpen, onClose, data, onSuccess }: HubSpotExportModalProps) {
  const [step, setStep] = useState<'validation' | 'options' | 'pipeline' | 'processing' | 'result'>('validation');
  const [validationResults, setValidationResults] = useState<any[]>([]);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [selectedPipeline, setSelectedPipeline] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<string>('');
  const [dealName, setDealName] = useState<string>('');
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      validateCompanies();
    }
  }, [isOpen]);

  const validateCompanies = async () => {
    try {
      setProcessing(true);
      setError('');

      const validations = await Promise.all(
        data.map(async (item) => {
          try {
            const response = await axios.post('/api/hubspot/validate', {
              cnpj: item.cnpj
            });
            return {
              ...item,
              validation: response.data
            };
          } catch (error) {
            return {
              ...item,
              validation: { exists: false, error: 'Erro ao validar' }
            };
          }
        })
      );

      setValidationResults(validations);
      setStep('options');
    } catch (error: any) {
      setError('Erro ao validar empresas no HubSpot');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  const loadPipelines = async () => {
    try {
      const response = await axios.get('/api/hubspot/pipelines');
      setPipelines(response.data.data || []);
    } catch (error) {
      setError('Erro ao carregar pipelines do HubSpot');
      console.error(error);
    }
  };

  const handleActionSelect = async (action: string) => {
    setSelectedAction(action);

    // Se a ação envolve criar negócio, carregar pipelines
    if (action.includes('deal')) {
      await loadPipelines();
      setStep('pipeline');
    } else {
      // Se não envolve negócio, executar diretamente
      executeExport(action);
    }
  };

  const handlePipelineSubmit = () => {
    if (!selectedPipeline) {
      setError('Selecione um pipeline');
      return;
    }
    executeExport(selectedAction, selectedPipeline, selectedStage, dealName);
  };

  const executeExport = async (action: string, pipelineId?: string, dealStage?: string, customDealName?: string) => {
    try {
      setStep('processing');
      setProcessing(true);
      setError('');

      const response = await axios.post('/api/hubspot/interactive-export', {
        data,
        action,
        pipelineId,
        dealStage,
        dealName: customDealName || `${data[0].razaoSocial} - Novo Negócio`
      });

      setResults(response.data);
      setStep('result');

      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Erro ao exportar para HubSpot');
      setStep('options');
    } finally {
      setProcessing(false);
    }
  };

  const getActionOptions = () => {
    const existingCompanies = validationResults.filter(v => v.validation.exists);
    const newCompanies = validationResults.filter(v => !v.validation.exists);

    const options = [];

    if (newCompanies.length > 0) {
      options.push({
        value: 'create',
        label: `Cadastrar ${newCompanies.length} nova(s) empresa(s)`,
        description: 'Criar registro de empresa no HubSpot sem negócio',
        icon: <Building2 className="text-blue-600" size={24} />
      });
      options.push({
        value: 'create_and_deal',
        label: `Cadastrar ${newCompanies.length} empresa(s) + Criar Negócio`,
        description: 'Criar empresa e abrir negócio automaticamente',
        icon: <Briefcase className="text-green-600" size={24} />
      });
    }

    if (existingCompanies.length > 0) {
      options.push({
        value: 'update',
        label: `Atualizar ${existingCompanies.length} empresa(s) existente(s)`,
        description: 'Atualizar dados das empresas no HubSpot',
        icon: <Building2 className="text-orange-600" size={24} />
      });
      options.push({
        value: 'create_deal',
        label: `Criar Negócio para ${existingCompanies.length} empresa(s)`,
        description: 'Criar novo negócio vinculado às empresas existentes',
        icon: <Briefcase className="text-purple-600" size={24} />
      });
      options.push({
        value: 'update_and_deal',
        label: `Atualizar ${existingCompanies.length} empresa(s) + Criar Negócio`,
        description: 'Atualizar dados e criar negócio',
        icon: <Briefcase className="text-indigo-600" size={24} />
      });
    }

    return options;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Exportar para HubSpot</h2>
            <p className="text-sm text-gray-600 mt-1">{data.length} empresa(s) selecionada(s)</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Validation Step */}
          {step === 'validation' && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Validando empresas no HubSpot...</p>
            </div>
          )}

          {/* Options Step */}
          {step === 'options' && (
            <div className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Resultados da Validação</h3>
                <div className="text-sm text-blue-800">
                  <p>✓ {validationResults.filter(v => v.validation.exists).length} empresa(s) já cadastrada(s)</p>
                  <p>+ {validationResults.filter(v => !v.validation.exists).length} empresa(s) nova(s)</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Escolha uma ação:</h3>
                <div className="space-y-3">
                  {getActionOptions().map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleActionSelect(option.value)}
                      className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left flex items-start gap-4"
                    >
                      <div className="flex-shrink-0 mt-1">
                        {option.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{option.label}</h4>
                        <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Pipeline Step */}
          {step === 'pipeline' && (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 text-sm">
                  Você escolheu criar um negócio. Selecione o pipeline e estágio.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pipeline *
                </label>
                <select
                  value={selectedPipeline}
                  onChange={(e) => {
                    setSelectedPipeline(e.target.value);
                    setSelectedStage('');
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione um pipeline</option>
                  {pipelines.map((pipeline) => (
                    <option key={pipeline.id} value={pipeline.id}>
                      {pipeline.label}
                    </option>
                  ))}
                </select>
              </div>

              {selectedPipeline && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estágio
                  </label>
                  <select
                    value={selectedStage}
                    onChange={(e) => setSelectedStage(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Primeiro estágio (padrão)</option>
                    {pipelines
                      .find(p => p.id === selectedPipeline)
                      ?.stages.map((stage: any) => (
                        <option key={stage.id} value={stage.id}>
                          {stage.label}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Negócio (opcional)
                </label>
                <input
                  type="text"
                  value={dealName}
                  onChange={(e) => setDealName(e.target.value)}
                  placeholder={`${data[0]?.razaoSocial} - Novo Negócio`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('options')}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Voltar
                </button>
                <button
                  onClick={handlePipelineSubmit}
                  disabled={!selectedPipeline}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* Processing Step */}
          {step === 'processing' && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Exportando para HubSpot...</p>
              <p className="text-sm text-gray-500 mt-2">Isso pode levar alguns segundos</p>
            </div>
          )}

          {/* Result Step */}
          {step === 'result' && results && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-green-900">Exportação Concluída!</h3>
                  <p className="text-green-800 text-sm mt-1">
                    {results.summary.successful} de {results.summary.total} empresa(s) processada(s) com sucesso
                  </p>
                </div>
              </div>

              {results.summary.failed > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800 text-sm">
                    {results.summary.failed} empresa(s) com erro. Verifique os detalhes abaixo.
                  </p>
                </div>
              )}

              <div className="max-h-60 overflow-y-auto space-y-2">
                {results.results.map((result: any, index: number) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      result.success
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <p className={`text-sm font-medium ${
                      result.success ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {data[index]?.razaoSocial || `Empresa ${index + 1}`}
                    </p>
                    {result.error && (
                      <p className="text-xs text-red-700 mt-1">{result.error}</p>
                    )}
                    {result.action && (
                      <p className="text-xs text-green-700 mt-1">
                        Ação: {result.action}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={onClose}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Fechar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
