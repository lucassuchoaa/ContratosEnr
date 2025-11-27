import React, { useState, useEffect } from 'react';
import { useHubSpot } from '../../hooks/useHubSpot';
import { EnrichedCNPJData } from '../../services/cnpjApi';
import toast from 'react-hot-toast';

interface Props {
  data: EnrichedCNPJData[];
  onClose: () => void;
}

export function HubSpotExportModal({ data, onClose }: Props) {
  const {
    pipelines,
    loadPipelines,
    isLoadingPipelines,
    exportToHubSpot,
    isExporting,
    config,
    isLoadingConfig,
  } = useHubSpot();

  const [createDeal, setCreateDeal] = useState(false);
  const [selectedPipeline, setSelectedPipeline] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [dealName, setDealName] = useState('');

  // Load pipelines when modal opens
  useEffect(() => {
    if (config?.configured) {
      loadPipelines();
    }
  }, [config, loadPipelines]);

  const handleExport = () => {
    if (!config?.configured) {
      toast.error('Configure a API do HubSpot primeiro');
      return;
    }

    const exportData = {
      data,
      createDeal,
      ...(createDeal && {
        pipelineId: selectedPipeline,
        dealStage: selectedStage,
        dealName: dealName || `Exportação ${new Date().toLocaleDateString()}`,
      }),
    };

    exportToHubSpot(exportData, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const selectedPipelineData = pipelines?.find((p) => p.id === selectedPipeline);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Header */}
          <div className="bg-orange-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-white">
                Exportar para HubSpot
              </h3>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-4">
            {isLoadingConfig ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
              </div>
            ) : !config?.configured ? (
              <div className="text-center py-8">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  HubSpot não configurado
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Configure sua API Key do HubSpot nas configurações antes de exportar
                </p>
                <div className="mt-6">
                  <button
                    onClick={onClose}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary */}
                <div className="bg-blue-50 rounded-md p-4">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">{data.length}</span>{' '}
                    {data.length === 1 ? 'empresa será exportada' : 'empresas serão exportadas'} para o HubSpot
                  </p>
                </div>

                {/* Create Deal Option */}
                <div className="flex items-center">
                  <input
                    id="create-deal"
                    type="checkbox"
                    checked={createDeal}
                    onChange={(e) => setCreateDeal(e.target.checked)}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                  />
                  <label htmlFor="create-deal" className="ml-2 block text-sm text-gray-900">
                    Criar negócio (deal) junto com a empresa
                  </label>
                </div>

                {/* Deal Options */}
                {createDeal && (
                  <div className="space-y-4 pl-6 border-l-2 border-orange-200">
                    {/* Deal Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome do Negócio
                      </label>
                      <input
                        type="text"
                        value={dealName}
                        onChange={(e) => setDealName(e.target.value)}
                        placeholder={`Exportação ${new Date().toLocaleDateString()}`}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500 text-sm"
                      />
                    </div>

                    {/* Pipeline Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Pipeline
                      </label>
                      {isLoadingPipelines ? (
                        <div className="flex items-center text-sm text-gray-500">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-600 mr-2"></div>
                          Carregando pipelines...
                        </div>
                      ) : pipelines && pipelines.length > 0 ? (
                        <select
                          value={selectedPipeline}
                          onChange={(e) => {
                            setSelectedPipeline(e.target.value);
                            setSelectedStage('');
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500 text-sm"
                        >
                          <option value="">Selecione um pipeline</option>
                          {pipelines.map((pipeline) => (
                            <option key={pipeline.id} value={pipeline.id}>
                              {pipeline.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-sm text-gray-500">Nenhum pipeline disponível</p>
                      )}
                    </div>

                    {/* Stage Selection */}
                    {selectedPipelineData && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Estágio
                        </label>
                        <select
                          value={selectedStage}
                          onChange={(e) => setSelectedStage(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500 text-sm"
                        >
                          <option value="">Selecione um estágio</option>
                          {selectedPipelineData.stages
                            .sort((a, b) => a.displayOrder - b.displayOrder)
                            .map((stage) => (
                              <option key={stage.id} value={stage.id}>
                                {stage.label}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          {config?.configured && (
            <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={onClose}
                disabled={isExporting}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleExport}
                disabled={isExporting || (createDeal && (!selectedPipeline || !selectedStage))}
                className="px-4 py-2 bg-orange-600 text-white rounded-md text-sm font-medium hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExporting ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    Exportando...
                  </span>
                ) : (
                  'Exportar'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
