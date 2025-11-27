import { useMutation, useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/cnpjApi';
import toast from 'react-hot-toast';

export function useAdmin() {
  // Pré-aprovações
  const preApprovals = useQuery({
    queryKey: ['pre-approvals'],
    queryFn: () => adminApi.listPreApprovals(),
  });

  const preApproveEmail = useMutation({
    mutationFn: ({ email, roleId }: { email: string; roleId: string }) =>
      adminApi.preApproveEmail(email, roleId),
    onSuccess: () => {
      toast.success('Email pré-aprovado com sucesso!');
      preApprovals.refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao pré-aprovar email');
    },
  });

  const deletePreApproval = useMutation({
    mutationFn: (id: string) => adminApi.deletePreApproval(id),
    onSuccess: () => {
      toast.success('Pré-aprovação removida');
      preApprovals.refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao remover pré-aprovação');
    },
  });

  // Usuários
  const users = useQuery({
    queryKey: ['users'],
    queryFn: () => adminApi.listUsers(),
  });

  const updateUserRole = useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      adminApi.updateUserRole(userId, roleId),
    onSuccess: () => {
      toast.success('Role do usuário atualizada!');
      users.refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao atualizar role');
    },
  });

  const updateUserStatus = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      adminApi.updateUserStatus(userId, isActive),
    onSuccess: (_, variables) => {
      toast.success(
        variables.isActive ? 'Usuário ativado!' : 'Usuário desativado!'
      );
      users.refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao atualizar status');
    },
  });

  // Roles
  const roles = useQuery({
    queryKey: ['roles'],
    queryFn: () => adminApi.listRoles(),
  });

  // Logs
  const logs = useQuery({
    queryKey: ['admin-logs'],
    queryFn: () => adminApi.getLogs(),
    enabled: false, // Manual trigger
  });

  // Estatísticas do sistema
  const systemStats = useQuery({
    queryKey: ['system-stats'],
    queryFn: () => adminApi.getSystemStats(),
  });

  return {
    // Pré-aprovações
    preApprovals: preApprovals.data,
    isLoadingPreApprovals: preApprovals.isLoading,
    preApproveEmail: preApproveEmail.mutate,
    isPreApproving: preApproveEmail.isPending,
    deletePreApproval: deletePreApproval.mutate,
    isDeleting: deletePreApproval.isPending,
    refetchPreApprovals: preApprovals.refetch,

    // Usuários
    users: users.data,
    isLoadingUsers: users.isLoading,
    updateUserRole: updateUserRole.mutate,
    isUpdatingRole: updateUserRole.isPending,
    updateUserStatus: updateUserStatus.mutate,
    isUpdatingStatus: updateUserStatus.isPending,
    refetchUsers: users.refetch,

    // Roles
    roles: roles.data,
    isLoadingRoles: roles.isLoading,

    // Logs
    logs: logs.data,
    isLoadingLogs: logs.isLoading,
    loadLogs: logs.refetch,

    // Estatísticas
    systemStats: systemStats.data,
    isLoadingSystemStats: systemStats.isLoading,
    refetchSystemStats: systemStats.refetch,
  };
}
