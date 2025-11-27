import React, { useState } from 'react';
import { UploadSpreadsheet } from './UploadSpreadsheet';
import { useCNPJQuery } from '../../hooks/useCNPJQuery';

interface Props {
  onSearch: (cnpjs: string[]) => void;
  isLoading: boolean;
}

type InputMode = 'single' | 'multiple' | 'upload';

export function CNPJQueryForm({ onSearch, isLoading }: Props) {
  const [mode, setMode] = useState<InputMode>('single');
  const [cnpj, setCnpj] = useState('');
  const [cnpjs, setCnpjs] = useState('');
  const { downloadTemplate } = useCNPJQuery();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let cnpjList: string[] = [];

    if (mode === 'single') {
      cnpjList = [cnpj.trim()];
    } else if (mode === 'multiple') {
      cnpjList = cnpjs
        .split('\n')
        .map(c => c.trim())
        .filter(c => c.length > 0);
    }

    if (cnpjList.length === 0) {
      alert('Informe ao menos um CNPJ');
      return;
    }

    onSearch(cnpjList);
  };

  const handleModeChange = (newMode: InputMode) => {
    setMode(newMode);
    setCnpj('');
    setCnpjs('');
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Mode Selector */}
      <div className="mb-6">
        <div className="flex gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => handleModeChange('single')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              mode === 'single'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            CNPJ Único
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('multiple')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              mode === 'multiple'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Múltiplos CNPJs
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('upload')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              mode === 'upload'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Upload Planilha
          </button>
        </div>
      </div>

      {/* Upload Mode */}
      {mode === 'upload' ? (
        <div>
          <button
            onClick={downloadTemplate}
            className="mb-4 inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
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
            Baixar Template
          </button>
          <UploadSpreadsheet />
        </div>
      ) : (
        /* Input Form */
        <form onSubmit={handleSubmit}>
          {mode === 'single' ? (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CNPJ
              </label>
              <input
                type="text"
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                placeholder="00.000.000/0001-91"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={isLoading}
              />
              <p className="mt-1 text-sm text-gray-500">
                Digite o CNPJ com ou sem formatação
              </p>
            </div>
          ) : (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CNPJs (um por linha)
              </label>
              <textarea
                value={cnpjs}
                onChange={(e) => setCnpjs(e.target.value)}
                placeholder={'00.000.000/0001-91\n11.222.333/0001-44\n22.333.444/0001-55'}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                required
                disabled={isLoading}
              />
              <p className="mt-1 text-sm text-gray-500">
                Digite um CNPJ por linha, com ou sem formatação
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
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
                Consultando...
              </span>
            ) : (
              'Consultar CNPJs'
            )}
          </button>
        </form>
      )}
    </div>
  );
}
