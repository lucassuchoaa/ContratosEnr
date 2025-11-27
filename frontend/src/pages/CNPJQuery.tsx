import React, { useState } from 'react';
import { CNPJQueryForm } from '../components/cnpj/CNPJQueryForm';
import { ResultsTable } from '../components/cnpj/ResultsTable';
import { StatsCard } from '../components/cnpj/StatsCard';
import { useCNPJQuery } from '../hooks/useCNPJQuery';

export function CNPJQuery() {
  const {
    search,
    isSearching,
    searchData,
    stats,
    isLoadingStats,
    exportExcel,
    refetchStats
  } = useCNPJQuery();

  const [results, setResults] = useState<any[]>([]);

  const handleSearch = (cnpjs: string[]) => {
    search(cnpjs, {
      onSuccess: (data) => {
        setResults(data.data || []);
        refetchStats();
      },
    });
  };

  const handleExport = (includeRawData = false) => {
    if (results.length > 0) {
      exportExcel(results, includeRawData);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Consulta CNPJ Avançada
        </h1>
        <p className="text-gray-600 mt-2">
          Consulte dados completos de empresas com enriquecimento de informações
        </p>
      </div>

      {/* Estatísticas */}
      <div className="mb-8">
        <StatsCard stats={stats} isLoading={isLoadingStats} />
      </div>

      {/* Formulário de Consulta */}
      <div className="mb-8">
        <CNPJQueryForm onSearch={handleSearch} isLoading={isSearching} />
      </div>

      {/* Resultados */}
      {results.length > 0 && (
        <ResultsTable
          data={results}
          onExportExcel={handleExport}
        />
      )}

      {/* Loading State */}
      {isSearching && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-4 text-gray-600">Consultando CNPJs...</span>
        </div>
      )}

      {/* Empty State */}
      {!isSearching && results.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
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
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Nenhuma consulta realizada
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Utilize o formulário acima para consultar CNPJs
          </p>
        </div>
      )}
    </div>
  );
}
