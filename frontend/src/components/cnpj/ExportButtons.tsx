import React, { useState } from 'react';
import { HubSpotExportModal } from '../hubspot/HubSpotExportModal';
import { EnrichedCNPJData } from '../../services/cnpjApi';

interface Props {
  data: EnrichedCNPJData[];
  onExportExcel: (includeRawData?: boolean) => void;
}

export function ExportButtons({ data, onExportExcel }: Props) {
  const [showHubSpotModal, setShowHubSpotModal] = useState(false);
  const [showExcelOptions, setShowExcelOptions] = useState(false);

  const handleExcelExport = (includeRawData: boolean) => {
    onExportExcel(includeRawData);
    setShowExcelOptions(false);
  };

  return (
    <>
      <div className="flex gap-2">
        {/* Excel Export with Options */}
        <div className="relative">
          <button
            onClick={() => setShowExcelOptions(!showExcelOptions)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Exportar Excel
            <svg
              className="w-4 h-4 ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {/* Dropdown Options */}
          {showExcelOptions && (
            <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
              <div className="py-1">
                <button
                  onClick={() => handleExcelExport(false)}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Dados Processados
                  <span className="block text-xs text-gray-500">
                    Apenas dados enriquecidos
                  </span>
                </button>
                <button
                  onClick={() => handleExcelExport(true)}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Dados Completos
                  <span className="block text-xs text-gray-500">
                    Inclui dados brutos da API
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* HubSpot Export */}
        <button
          onClick={() => setShowHubSpotModal(true)}
          className="inline-flex items-center px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          Exportar HubSpot
        </button>
      </div>

      {/* HubSpot Export Modal */}
      <HubSpotExportModal
        isOpen={showHubSpotModal}
        data={data}
        onClose={() => setShowHubSpotModal(false)}
        onSuccess={() => {
          setShowHubSpotModal(false);
          alert('Empresas exportadas para HubSpot com sucesso!');
        }}
      />

      {/* Click outside to close dropdown */}
      {showExcelOptions && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowExcelOptions(false)}
        />
      )}
    </>
  );
}
