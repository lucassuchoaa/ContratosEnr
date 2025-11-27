import React from 'react';
import { useAdmin } from '../../hooks/useAdmin';

export function RoleManagement() {
  const { roles, isLoadingRoles } = useAdmin();

  if (isLoadingRoles) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const renderPermissionBadge = (value: any) => {
    if (typeof value === 'boolean') {
      return value ? (
        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          Sim
        </span>
      ) : (
        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
          Não
        </span>
      );
    }

    if (value === null) {
      return (
        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
          Ilimitado
        </span>
      );
    }

    return (
      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
        {value}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Info */}
      <div className="bg-blue-50 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-blue-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Sistema de Roles e Permissões
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                As roles definem o que cada usuário pode fazer no sistema. A
                hierarquia é baseada no nível (0 = mais alto). Roles são
                configuradas no backend via seed scripts.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Roles Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles?.map((role: any) => {
          const permissions = JSON.parse(role.permissions || '{}');

          return (
            <div
              key={role.id}
              className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-blue-400 transition-colors"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {role.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Nível hierárquico: {role.level}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <svg
                    className="h-10 w-10 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
              </div>

              {/* Permissions */}
              <div className="space-y-3">
                {/* CNPJ Query */}
                {permissions.cnpjQuery && (
                  <div className="border-t pt-3">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Consulta CNPJ
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ativado:</span>
                        {renderPermissionBadge(permissions.cnpjQuery.enabled)}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Limite Mensal:</span>
                        {renderPermissionBadge(
                          permissions.cnpjQuery.monthlyLimit
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Exports */}
                <div className="border-t pt-3">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Exportações
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Excel:</span>
                      {renderPermissionBadge(permissions.exportExcel)}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">HubSpot:</span>
                      {renderPermissionBadge(permissions.exportHubspot)}
                    </div>
                  </div>
                </div>

                {/* Admin */}
                {permissions.admin && (
                  <div className="border-t pt-3">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Administração
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Gerenciar Usuários:</span>
                        {renderPermissionBadge(permissions.admin.manageUsers)}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Pré-aprovar:</span>
                        {renderPermissionBadge(permissions.admin.preApprove)}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ver Logs:</span>
                        {renderPermissionBadge(permissions.admin.viewLogs)}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Config Sistema:</span>
                        {renderPermissionBadge(
                          permissions.admin.systemSettings
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Upload */}
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Upload Planilha:</span>
                    {renderPermissionBadge(permissions.uploadSpreadsheet)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hierarchy Explanation */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Hierarquia de Permissões
        </h3>
        <div className="space-y-3">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-purple-600 font-bold text-sm">0</span>
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-gray-900">SuperAdmin</h4>
              <p className="text-sm text-gray-600">
                Acesso total ao sistema, sem limites. Pode gerenciar tudo.
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-blue-600 font-bold text-sm">1</span>
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-gray-900">Admin</h4>
              <p className="text-sm text-gray-600">
                Pode gerenciar usuários e fazer consultas sem limite mensal.
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                <span className="text-green-600 font-bold text-sm">2</span>
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-gray-900">Manager</h4>
              <p className="text-sm text-gray-600">
                Consultas limitadas (500/mês) e exports, sem acesso admin.
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                <span className="text-gray-600 font-bold text-sm">3</span>
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-gray-900">User</h4>
              <p className="text-sm text-gray-600">
                Acesso básico com limite de 100 consultas por mês.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
