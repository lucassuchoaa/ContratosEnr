import { useMutation, useQuery } from '@tanstack/react-query';
import { hubspotApi, HubSpotExportRequest } from '../services/cnpjApi';
import toast from 'react-hot-toast';

export function useHubSpot() {
  // Listar pipelines
  const pipelines = useQuery({
    queryKey: ['hubspot-pipelines'],
    queryFn: () => hubspotApi.getPipelines(),
    enabled: false, // Só carregar quando necessário
  });

  // Exportar para HubSpot
  const exportMutation = useMutation({
    mutationFn: (request: HubSpotExportRequest) => hubspotApi.exportToHubSpot(request),
    onSuccess: (data) => {
      const { successful, failed } = data.summary;
      toast.success(
        `Exportação concluída! ${successful} sucesso(s), ${failed} falha(s)`
      );
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao exportar para HubSpot');
    },
  });

  // Verificar configuração
  const config = useQuery({
    queryKey: ['hubspot-config'],
    queryFn: () => hubspotApi.getConfig(),
  });

  // Salvar configuração
  const saveConfigMutation = useMutation({
    mutationFn: (apiKey: string) => hubspotApi.saveConfig(apiKey),
    onSuccess: () => {
      toast.success('Configuração HubSpot salva com sucesso!');
      config.refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao salvar configuração');
    },
  });

  // Testar conexão
  const testConnectionMutation = useMutation({
    mutationFn: () => hubspotApi.testConnection(),
    onSuccess: () => {
      toast.success('Conexão com HubSpot bem-sucedida!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Falha na conexão com HubSpot');
    },
  });

  return {
    pipelines: pipelines.data,
    loadPipelines: pipelines.refetch,
    isLoadingPipelines: pipelines.isLoading,
    exportToHubSpot: exportMutation.mutate,
    isExporting: exportMutation.isPending,
    exportData: exportMutation.data,
    config: config.data,
    isLoadingConfig: config.isLoading,
    saveConfig: saveConfigMutation.mutate,
    isSavingConfig: saveConfigMutation.isPending,
    testConnection: testConnectionMutation.mutate,
    isTesting: testConnectionMutation.isPending,
  };
}
