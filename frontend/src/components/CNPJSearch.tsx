import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { companyService } from '../services/api';
import { CompanyData } from '../../../shared/types';

interface CNPJSearchProps {
  onCompanyFound: (company: CompanyData) => void;
}

export const CNPJSearch: React.FC<CNPJSearchProps> = ({ onCompanyFound }) => {
  const [cnpj, setCnpj] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatCNPJ = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 14) {
      return numbers
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }
    return value;
  };

  const handleCNPJChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCNPJ(e.target.value);
    setCnpj(formatted);
    setError('');
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCNPJ = cnpj.replace(/\D/g, '');

    if (cleanCNPJ.length !== 14) {
      setError('CNPJ deve conter 14 dígitos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const company = await companyService.searchByCNPJ(cleanCNPJ);
      onCompanyFound(company);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Erro ao buscar CNPJ. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Buscar Dados da Empresa</h2>

      <form onSubmit={handleSearch} className="space-y-4">
        <div>
          <label className="label">CNPJ</label>
          <div className="relative">
            <input
              type="text"
              value={cnpj}
              onChange={handleCNPJChange}
              placeholder="00.000.000/0000-00"
              className="input pr-12"
              maxLength={18}
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary p-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <p className="text-sm text-gray-600 text-center">
          Digite o CNPJ da empresa para buscar os dados na Receita Federal
        </p>
      </form>
    </div>
  );
};
