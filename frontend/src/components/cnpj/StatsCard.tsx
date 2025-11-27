import React from 'react';
import { StatsResponse } from '../../services/cnpjApi';

interface Props {
  stats?: StatsResponse;
  isLoading?: boolean;
}

export function StatsCard({ stats, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i}>
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const remaining = stats.remaining !== null ? stats.remaining : '∞';
  const monthlyLimit = stats.monthlyLimit !== null ? stats.monthlyLimit : '∞';
  const usagePercentage = stats.monthlyLimit !== null
    ? Math.round((stats.currentMonthUsage / stats.monthlyLimit) * 100)
    : 0;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Estatísticas de Uso
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Limite Mensal */}
        <div>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-8 w-8 text-blue-600"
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
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Limite Mensal</p>
              <p className="text-2xl font-bold text-gray-900">{monthlyLimit}</p>
            </div>
          </div>
        </div>

        {/* Uso Atual */}
        <div>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-8 w-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Uso no Mês</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.currentMonthUsage}
              </p>
            </div>
          </div>
        </div>

        {/* Restante */}
        <div>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className={`h-8 w-8 ${
                  typeof remaining === 'number' && remaining < 10
                    ? 'text-red-600'
                    : 'text-yellow-600'
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Restante</p>
              <p className="text-2xl font-bold text-gray-900">{remaining}</p>
            </div>
          </div>
        </div>

        {/* Total de Consultas */}
        <div>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-8 w-8 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalQueries}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar (se houver limite) */}
      {stats.monthlyLimit !== null && (
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progresso do mês</span>
            <span>{usagePercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                usagePercentage >= 90
                  ? 'bg-red-600'
                  : usagePercentage >= 70
                  ? 'bg-yellow-600'
                  : 'bg-green-600'
              }`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            ></div>
          </div>
          {usagePercentage >= 90 && (
            <p className="mt-2 text-sm text-red-600 font-medium">
              ⚠️ Você está próximo do limite mensal
            </p>
          )}
        </div>
      )}

      {/* Role Badge */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          {stats.role}
        </span>
      </div>
    </div>
  );
}
