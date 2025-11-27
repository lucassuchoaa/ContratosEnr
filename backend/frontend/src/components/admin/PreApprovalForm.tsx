import React, { useState } from 'react';
import { usePreApprovals, useRoles } from '../../hooks/useAdmin';
import toast from 'react-hot-toast';

export function PreApprovalForm() {
  const { preApprovals, isLoading, preApproveEmail, deletePreApproval } = usePreApprovals();
  const { roles } = useRoles();
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState('');
  const [filter, setFilter] = useState('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !roleId) {
      toast.error('Preencha todos os campos');
      return;
    }
    preApproveEmail({ email, roleId });
    setEmail('');
    setRoleId('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja remover esta pré-aprovação?')) {
      deletePreApproval(id);
      toast.success('Pré-aprovação removida!');
    }
  };

  const filteredApprovals = preApprovals?.filter((approval: any) => {
    if (filter === 'all') return true;
    if (filter === 'used') return approval.used;
    if (filter === 'unused') return !approval.used;
    return true;
  }) || [];

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900">Sobre Pré-Aprovações</h4>
        <p className="text-sm text-blue-800 mt-1">
          Pré-aprove emails para permitir que usuários se registrem com uma role específica.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md"
            placeholder="usuario@empresa.com"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Selecione uma role</option>
            {roles.map((role: any) => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
        >
          Pré-Aprovar Email
        </button>
      </form>

      <div className="flex justify-between items-center pt-6 border-t">
        <h4 className="font-medium">Emails Pré-Aprovados</h4>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md"
        >
          <option value="all">Todos</option>
          <option value="used">Usados</option>
          <option value="unused">Disponíveis</option>
        </select>
      </div>

      <div className="space-y-2">
        {filteredApprovals.map((approval: any) => (
          <div key={approval.id} className="flex justify-between items-center p-4 border border-gray-200 rounded-md">
            <div>
              <p className="font-medium">{approval.email}</p>
              <p className="text-sm text-gray-500">
                Role: {roles.find((r: any) => r.id === approval.roleId)?.name || 'N/A'}
                {approval.used && <span className="ml-2 text-green-600">✓ Usado</span>}
              </p>
            </div>
            <button
              onClick={() => handleDelete(approval.id)}
              className="text-red-600 hover:text-red-800"
            >
              Remover
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
