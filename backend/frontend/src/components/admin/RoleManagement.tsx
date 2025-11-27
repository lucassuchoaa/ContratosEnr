import React from 'react';
import { useRoles } from '../../hooks/useAdmin';

export function RoleManagement() {
  const { roles, isLoading } = useRoles();

  if (isLoading) {
    return <div className="animate-pulse">Carregando roles...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900">Hierarquia de Roles</h4>
        <p className="text-sm text-blue-800 mt-1">
          As roles definem o nível de acesso e permissões dos usuários no sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((role: any) => (
          <div key={role.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{role.name}</h3>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                Nível {role.level}
              </span>
            </div>

            {role.description && (
              <p className="text-sm text-gray-600 mb-4">{role.description}</p>
            )}

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Permissões:</h4>
              {role.permissions && typeof role.permissions === 'string' && (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(JSON.parse(role.permissions)).map(([key, value]: [string, any]) => (
                    <div key={key} className="text-sm">
                      <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>{' '}
                      {typeof value === 'boolean' ? (
                        value ? <span className="text-green-600">✓</span> : <span className="text-red-600">✗</span>
                      ) : typeof value === 'object' && value.enabled !== undefined ? (
                        value.enabled ? <span className="text-green-600">✓</span> : <span className="text-red-600">✗</span>
                      ) : (
                        <span className="text-gray-600">{JSON.stringify(value)}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Explicação dos Níveis</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li><strong>Nível 0 (SuperAdmin):</strong> Acesso total ao sistema, incluindo gestão de usuários e configurações</li>
          <li><strong>Nível 1 (Admin):</strong> Acesso administrativo com algumas restrições</li>
          <li><strong>Nível 2 (Manager):</strong> Acesso gerencial limitado</li>
          <li><strong>Nível 3 (User):</strong> Acesso básico apenas para consultas</li>
        </ul>
      </div>
    </div>
  );
}
