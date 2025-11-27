import React from 'react';
import { EnrichedCNPJData } from '../../services/cnpjApi';
import { useHubSpot } from '../../hooks/useHubSpot';

interface Props {
  data: EnrichedCNPJData[];
  onExportExcel: (includeRawData?: boolean) => void;
}

export function ExportButtons({ data, onExportExcel }: Props) {
  const { exportToHubSpot, isExporting, config } = useHubSpot();

  const handleHubSpotExport = () => {
    if (!config) {
      alert('Configure o HubSpot primeiro em Admin > Config HubSpot');
      return;
    }
    alert('Exportação para HubSpot disponível após salvar a consulta');
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => onExportExcel(false)}
        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
      >
        <svg className="w-5 h-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
        Excel
      </button>

      <button
        onClick={() => onExportExcel(true)}
        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
      >
        <svg className="w-5 h-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
        </svg>
        Excel + Dados Brutos
      </button>

      {config && (
        <button
          onClick={handleHubSpotExport}
          disabled={isExporting}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50"
        >
          {isExporting ? 'Exportando...' : 'Exportar para HubSpot'}
        </button>
      )}
    </div>
  );
}
