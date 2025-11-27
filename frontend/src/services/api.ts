import axios from 'axios';
import {
  CompanyData,
  CreateContractRequest,
  ContractResponse,
  ClickSignSendRequest,
  ClickSignSendResponse,
} from '../../../shared/types';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para logging de requisições
api.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para logging de respostas
api.interceptors.response.use(
  (response) => {
    console.log(`[API] Response:`, response.data);
    return response;
  },
  (error) => {
    console.error(`[API] Error:`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const companyService = {
  async searchByCNPJ(cnpj: string): Promise<CompanyData> {
    const response = await api.get(`/company/search/${cnpj}`);
    return response.data.data;
  },
};

export const contractService = {
  async create(data: CreateContractRequest): Promise<ContractResponse> {
    const response = await api.post('/contracts', data);
    return response.data.data;
  },

  async list(): Promise<ContractResponse[]> {
    const response = await api.get('/contracts');
    return response.data.data;
  },

  async getById(id: string): Promise<ContractResponse> {
    const response = await api.get(`/contracts/${id}`);
    return response.data.data;
  },

  async sendToClickSign(data: ClickSignSendRequest): Promise<ClickSignSendResponse> {
    const response = await api.post('/contracts/send-clicksign', data);
    return response.data;
  },
};

export default api;
