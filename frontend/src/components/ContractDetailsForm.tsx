import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ContractData } from '../../../shared/types';
import { FileText, CheckCircle } from 'lucide-react';
import axios from 'axios';

interface ContractTemplate {
  id: string;
  name: string;
  description: string | null;
  templateType: string;
}

interface ContractDetailsFormProps {
  onSubmit: (data: ContractData) => void;
}

export const ContractDetailsForm: React.FC<ContractDetailsFormProps> = ({ onSubmit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<ContractData>();
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:3001/api';

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await axios.get<ContractTemplate[]>(
        `${API_URL}/admin/templates?activeOnly=true`
      );
      setTemplates(response.data);
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateToggle = (templateId: string) => {
    setSelectedTemplates((prev) =>
      prev.includes(templateId)
        ? prev.filter((id) => id !== templateId)
        : [...prev, templateId]
    );
  };

  const handleFormSubmit = (data: ContractData) => {
    if (selectedTemplates.length === 0) {
      alert('Selecione pelo menos um template');
      return;
    }
    onSubmit({ ...data, selectedTemplates });
  };

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6">
        <FileText className="w-6 h-6 text-primary-600" />
        <h2 className="text-2xl font-bold">Detalhes do Contrato</h2>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div>
          <label className="label">Documentos do Contrato *</label>
          <p className="text-sm text-gray-600 mb-3">
            Selecione os documentos que deseja gerar para este contrato
          </p>
          {loading ? (
            <div className="text-center py-4 text-gray-500">Carregando templates...</div>
          ) : templates.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              Nenhum template ativo disponível
            </div>
          ) : (
            <div className="space-y-2">
              {templates.map((template) => (
                <label
                  key={template.id}
                  className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedTemplates.includes(template.id)}
                    onChange={() => handleTemplateToggle(template.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{template.name}</span>
                      {selectedTemplates.includes(template.id) && (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      )}
                    </div>
                    {template.description && (
                      <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">Código: {template.templateType}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
          {!loading && selectedTemplates.length === 0 && (
            <p className="text-red-500 text-sm mt-2">Selecione pelo menos um documento</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Quantidade Potencial de Vidas *</label>
            <input
              type="number"
              {...register('quantidadePotencialVidas', {
                required: 'Campo obrigatório',
                min: { value: 1, message: 'Deve ser maior que 0' },
              })}
              className="input"
              placeholder="100"
              min="1"
            />
            {errors.quantidadePotencialVidas && (
              <p className="text-red-500 text-sm mt-1">
                {errors.quantidadePotencialVidas.message}
              </p>
            )}
          </div>

          <div>
            <label className="label">Total de Vidas Prometidas *</label>
            <input
              type="number"
              {...register('totalVidasPrometidas', {
                required: 'Campo obrigatório',
                min: { value: 1, message: 'Deve ser maior que 0' },
              })}
              className="input"
              placeholder="50"
              min="1"
            />
            {errors.totalVidasPrometidas && (
              <p className="text-red-500 text-sm mt-1">
                {errors.totalVidasPrometidas.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="label">Cashback *</label>
          <input
            type="text"
            {...register('cashback', { required: 'Campo obrigatório' })}
            className="input"
            placeholder="R$ 10.000,00 ou 5%"
          />
          {errors.cashback && (
            <p className="text-red-500 text-sm mt-1">{errors.cashback.message}</p>
          )}
          <p className="text-sm text-gray-500 mt-1">
            Digite o valor ou percentual do cashback
          </p>
        </div>

        <div>
          <label className="label">Cronograma de Implantação</label>
          <textarea
            {...register('cronogramaImplantacao')}
            className="input resize-none"
            rows={6}
            placeholder="Descreva o cronograma de implantação...&#10;&#10;Exemplo:&#10;Fase 1 (30 dias): Cadastramento inicial&#10;Fase 2 (60 dias): Treinamento e integração&#10;Fase 3 (90 dias): Go-live completo"
          />
          <p className="text-sm text-gray-500 mt-1">
            Opcional: descreva as fases e prazos da implantação
          </p>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" className="btn btn-primary">
            Gerar Documentos
          </button>
        </div>
      </form>
    </div>
  );
};
