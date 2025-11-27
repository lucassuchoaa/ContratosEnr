import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

// Criar instância do axios com configuração
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token em todas as requests - TEMPORARILY DISABLED
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('accessToken');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// Interceptor para tratar erros de autenticação - TEMPORARILY DISABLED
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       // Token inválido/expirado
//       localStorage.removeItem('accessToken');
//       localStorage.removeItem('user');
//       window.location.href = '/admin/login';
//     }
//     return Promise.reject(error);
//   }
// );

// ===== CNPJ QUERY =====

export interface CNPJQueryRequest {
  cnpjs: string[];
}

export interface CNPJQueryResponse {
  success: boolean;
  total: number;
  data: EnrichedCNPJData[];
}

export interface EnrichedCNPJData {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  situacao: string;
  dataAbertura: string;
  capitalSocial?: string;
  naturezaJuridica?: string;
  porte?: string;
  telefone?: string;
  email?: string;
  endereco: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
  };
  representantes: Array<{
    nome: string;
    cargo: string;
    linkedinUrl?: string;
  }>;
  telefones: string[];
  faturamentoEstimado?: string;
  numeroFuncionarios?: string;
}

export interface StatsResponse {
  monthlyLimit: number | null;
  currentMonthUsage: number;
  remaining: number | null;
  totalQueries: number;
  role: string;
}

export const cnpjApi = {
  // Consultar CNPJs
  search: async (cnpjs: string[]): Promise<CNPJQueryResponse> => {
    const { data } = await api.post('/cnpj-query/search', { cnpjs });
    return data;
  },

  // Exportar para Excel
  exportExcel: async (queryData: EnrichedCNPJData[], includeRawData = false): Promise<Blob> => {
    const { data } = await api.post(
      '/cnpj-query/export/excel',
      { data: queryData, includeRawData },
      { responseType: 'blob' }
    );
    return data;
  },

  // Download template
  downloadTemplate: async (): Promise<Blob> => {
    const { data } = await api.get('/cnpj-query/template', {
      responseType: 'blob',
    });
    return data;
  },

  // Histórico de consultas
  getHistory: async (page = 1, limit = 10) => {
    const { data } = await api.get('/cnpj-query/history', {
      params: { page, limit },
    });
    return data;
  },

  // Estatísticas
  getStats: async (): Promise<StatsResponse> => {
    const { data } = await api.get('/cnpj-query/stats');
    return data;
  },

  // Detalhes de consulta
  getQueryDetails: async (id: string) => {
    const { data } = await api.get(`/cnpj-query/${id}`);
    return data;
  },
};

// ===== UPLOAD =====

export const uploadApi = {
  // Upload de planilha
  uploadSpreadsheet: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post('/upload/spreadsheet', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  // Verificar status de processamento
  getStatus: async (queryId: string) => {
    const { data } = await api.get(`/upload/status/${queryId}`);
    return data;
  },
};

// ===== HUBSPOT =====

export interface HubSpotPipeline {
  id: string;
  label: string;
  displayOrder: number;
  active: boolean;
  stages: Array<{
    id: string;
    label: string;
    displayOrder: number;
  }>;
}

export interface HubSpotExportRequest {
  data: EnrichedCNPJData[];
  pipelineId?: string;
  createDeal?: boolean;
  dealName?: string;
  dealStage?: string;
  queryId?: string;
}

export const hubspotApi = {
  // Listar pipelines
  getPipelines: async (): Promise<HubSpotPipeline[]> => {
    const { data } = await api.get('/hubspot/pipelines');
    return data.data;
  },

  // Exportar para HubSpot
  exportToHubSpot: async (request: HubSpotExportRequest) => {
    const { data } = await api.post('/hubspot/export', request);
    return data;
  },

  // Salvar configuração
  saveConfig: async (apiKey: string) => {
    const { data } = await api.post('/hubspot/config', { apiKey });
    return data;
  },

  // Verificar configuração
  getConfig: async () => {
    const { data } = await api.get('/hubspot/config');
    return data;
  },

  // Testar conexão
  testConnection: async () => {
    const { data } = await api.post('/hubspot/test');
    return data;
  },
};

// ===== ADMIN =====

export const adminApi = {
  // Pré-aprovar email
  preApproveEmail: async (email: string, roleId: string) => {
    const { data } = await api.post('/admin/pre-approve', { email, roleId });
    return data;
  },

  // Listar pré-aprovações
  listPreApprovals: async (used?: boolean, page = 1, limit = 20) => {
    const { data } = await api.get('/admin/pre-approvals', {
      params: { used, page, limit },
    });
    return data;
  },

  // Deletar pré-aprovação
  deletePreApproval: async (id: string) => {
    const { data } = await api.delete(`/admin/pre-approvals/${id}`);
    return data;
  },

  // Listar usuários
  listUsers: async (roleId?: string, isActive?: boolean, page = 1, limit = 20) => {
    const { data } = await api.get('/admin/users', {
      params: { roleId, isActive, page, limit },
    });
    return data;
  },

  // Alterar role
  updateUserRole: async (userId: string, roleId: string) => {
    const { data } = await api.put(`/admin/users/${userId}/role`, { roleId });
    return data;
  },

  // Ativar/Desativar usuário
  updateUserStatus: async (userId: string, isActive: boolean) => {
    const { data} = await api.put(`/admin/users/${userId}/status`, { isActive });
    return data;
  },

  // Listar roles
  listRoles: async () => {
    const { data } = await api.get('/admin/roles');
    return data.data;
  },

  // Logs
  getLogs: async (service?: string, status?: string, page = 1, limit = 50) => {
    const { data } = await api.get('/admin/logs', {
      params: { service, status, page, limit },
    });
    return data;
  },

  // Estatísticas gerais
  getSystemStats: async () => {
    const { data } = await api.get('/admin/stats');
    return data;
  },
};

export default api;
