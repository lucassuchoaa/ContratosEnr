import React from 'react';
import { useForm } from 'react-hook-form';
import { CompanyData } from '../../../shared/types';
import { Building2, CheckCircle } from 'lucide-react';

interface CompanyFormProps {
  initialData: CompanyData;
  onSubmit: (data: CompanyData) => void;
}

export const CompanyForm: React.FC<CompanyFormProps> = ({ initialData, onSubmit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<CompanyData>({
    defaultValues: initialData,
  });

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6">
        <Building2 className="w-6 h-6 text-primary-600" />
        <h2 className="text-2xl font-bold">Dados da Empresa</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">CNPJ</label>
            <input
              {...register('cnpj')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">Razão Social *</label>
            <input
              {...register('razaoSocial', { required: 'Campo obrigatório' })}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">Nome Fantasia</label>
            <input
              {...register('nomeFantasia')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">Email *</label>
            <input
              type="email"
              {...register('email', {
                required: 'Campo obrigatório',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Email inválido',
                },
              })}
              className="input"
              placeholder="contato@empresa.com.br"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="label">Telefone</label>
            <input
              {...register('telefone')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="label">CEP</label>
            <input
              {...register('cep')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">Logradouro</label>
            <input
              {...register('logradouro')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="label">Número</label>
            <input
              {...register('numero')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="label">Complemento</label>
            <input
              {...register('complemento')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="label">Bairro</label>
            <input
              {...register('bairro')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="label">Cidade</label>
            <input
              {...register('cidade')}
              className="input bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="label">UF</label>
            <input
              {...register('uf')}
              className="input bg-gray-100"
              readOnly
              maxLength={2}
            />
          </div>

          <div>
            <label className="label">Situação Cadastral</label>
            <input
              {...register('situacaoCadastral')}
              className="input bg-gray-100"
              readOnly
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" className="btn btn-primary flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Confirmar Dados
          </button>
        </div>
      </form>
    </div>
  );
};
