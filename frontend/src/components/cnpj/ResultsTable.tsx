import React from 'react';
import { ExportButtons } from './ExportButtons';
import { EnrichedCNPJData } from '../../services/cnpjApi';

interface Props {
  data: EnrichedCNPJData[];
  onExportExcel: (includeRawData?: boolean) => void;
}

export function ResultsTable({ data, onExportExcel }: Props) {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Resultados ({data.length} {data.length === 1 ? 'empresa' : 'empresas'})
        </h2>
        <ExportButtons data={data} onExportExcel={onExportExcel} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                CNPJ
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Razão Social
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Situação
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Representantes
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Telefones
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Funcionários
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Faturamento
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-mono text-gray-900">
                    {item.cnpj}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900 font-medium">
                    {item.razaoSocial}
                  </div>
                  {item.nomeFantasia && (
                    <div className="text-sm text-gray-500">
                      {item.nomeFantasia}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.situacao === 'ATIVA'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {item.situacao}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {item.representantes && item.representantes.length > 0 ? (
                    <div className="space-y-1">
                      {item.representantes.slice(0, 2).map((rep, i) => (
                        <div key={i} className="text-sm">
                          <div className="font-medium text-gray-900">
                            {rep.nome}
                          </div>
                          <div className="text-gray-500 text-xs">
                            {rep.cargo}
                          </div>
                          {rep.linkedinUrl && (
                            <a
                              href={rep.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 text-xs inline-flex items-center mt-1"
                            >
                              <svg
                                className="w-3 h-3 mr-1"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.073 4.073 0 01.8 7.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84" />
                              </svg>
                              LinkedIn
                            </a>
                          )}
                        </div>
                      ))}
                      {item.representantes.length > 2 && (
                        <div className="text-xs text-gray-500 mt-1">
                          +{item.representantes.length - 2} mais
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {item.telefones && item.telefones.length > 0 ? (
                    <div className="space-y-1">
                      {item.telefones.slice(0, 2).map((tel, i) => (
                        <div key={i} className="text-sm text-gray-900 font-mono">
                          {tel}
                        </div>
                      ))}
                      {item.telefones.length > 2 && (
                        <div className="text-xs text-gray-500">
                          +{item.telefones.length - 2} mais
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.numeroFuncionarios || '-'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.faturamentoEstimado || '-'}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Total de {data.length} {data.length === 1 ? 'resultado' : 'resultados'}{' '}
          encontrado{data.length === 1 ? '' : 's'}
        </p>
      </div>
    </div>
  );
}
