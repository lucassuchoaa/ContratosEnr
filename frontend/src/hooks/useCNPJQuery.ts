import { useMutation, useQuery } from '@tanstack/react-query';
import { cnpjApi, uploadApi } from '../services/cnpjApi';
import toast from 'react-hot-toast';

export function useCNPJQuery() {
  // Consultar CNPJs
  const searchMutation = useMutation({
    mutationFn: (cnpjs: string[]) => cnpjApi.search(cnpjs),
    onSuccess: (data) => {
      toast.success(`${data.total} CNPJs processados com sucesso!`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao consultar CNPJs');
    },
  });

  // Estatísticas
  const stats = useQuery({
    queryKey: ['cnpj-stats'],
    queryFn: () => cnpjApi.getStats(),
  });

  // Histórico
  const history = useQuery({
    queryKey: ['cnpj-history'],
    queryFn: () => cnpjApi.getHistory(),
  });

  // Upload planilha
  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadApi.uploadSpreadsheet(file),
    onSuccess: () => {
      toast.success('Planilha enviada! Processando...');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro no upload');
    },
  });

  // Export Excel
  const exportExcel = async (data: any[], includeRawData = false) => {
    try {
      const blob = await cnpjApi.exportExcel(data, includeRawData);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `consulta_cnpj_${new Date().toISOString().split('T')[0]}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel baixado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar Excel');
    }
  };

  // Download template
  const downloadTemplate = async () => {
    try {
      const blob = await cnpjApi.downloadTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'template_cnpj.xlsx';
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Template baixado!');
    } catch (error) {
      toast.error('Erro ao baixar template');
    }
  };

  return {
    search: searchMutation.mutate,
    isSearching: searchMutation.isPending,
    searchData: searchMutation.data,
    searchError: searchMutation.error,
    stats: stats.data,
    isLoadingStats: stats.isLoading,
    history: history.data,
    isLoadingHistory: history.isLoading,
    upload: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
    uploadData: uploadMutation.data,
    exportExcel,
    downloadTemplate,
    refetchStats: stats.refetch,
    refetchHistory: history.refetch,
  };
}
