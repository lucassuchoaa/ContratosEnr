import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { RepresentativeData } from '../../../shared/types';
import { Users, Plus, Minus } from 'lucide-react';

interface RepresentativesFormProps {
  onSubmit: (representatives: RepresentativeData[]) => void;
}

interface FormData {
  rep1_nome: string;
  rep1_cpf: string;
  rep1_rg: string;
  rep1_email: string;
  rep1_telefone: string;
  rep1_cargo: string;
  rep2_nome?: string;
  rep2_cpf?: string;
  rep2_rg?: string;
  rep2_email?: string;
  rep2_telefone?: string;
  rep2_cargo?: string;
}

export const RepresentativesForm: React.FC<RepresentativesFormProps> = ({ onSubmit }) => {
  const [hasSecondRep, setHasSecondRep] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1-$2');
    }
    return value;
  };

  const handleFormSubmit = (data: FormData) => {
    const representatives: RepresentativeData[] = [
      {
        nome: data.rep1_nome,
        cpf: data.rep1_cpf.replace(/\D/g, ''),
        rg: data.rep1_rg,
        email: data.rep1_email,
        telefone: data.rep1_telefone,
        cargo: data.rep1_cargo,
        ordem: 1,
      },
    ];

    if (hasSecondRep && data.rep2_nome && data.rep2_cpf && data.rep2_email) {
      representatives.push({
        nome: data.rep2_nome,
        cpf: data.rep2_cpf.replace(/\D/g, ''),
        rg: data.rep2_rg,
        email: data.rep2_email,
        telefone: data.rep2_telefone,
        cargo: data.rep2_cargo,
        ordem: 2,
      });
    }

    onSubmit(representatives);
  };

  const RepresentativeFields = ({ prefix, required = false }: { prefix: 'rep1' | 'rep2'; required?: boolean }) => (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
      <h3 className="font-semibold text-lg">
        Representante Legal {prefix === 'rep1' ? '1' : '2'}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="label">Nome Completo {required && '*'}</label>
          <input
            {...register(`${prefix}_nome` as any, required ? { required: 'Campo obrigatório' } : {})}
            className="input"
            placeholder="Nome completo do representante"
          />
          {errors[`${prefix}_nome` as keyof typeof errors] && (
            <p className="text-red-500 text-sm mt-1">
              {errors[`${prefix}_nome` as keyof typeof errors]?.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">CPF {required && '*'}</label>
          <input
            {...register(`${prefix}_cpf` as any, {
              ...(required ? { required: 'Campo obrigatório' } : {}),
              pattern: {
                value: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
                message: 'CPF inválido',
              },
            })}
            className="input"
            placeholder="000.000.000-00"
            maxLength={14}
            onChange={(e) => {
              e.target.value = formatCPF(e.target.value);
            }}
          />
          {errors[`${prefix}_cpf` as keyof typeof errors] && (
            <p className="text-red-500 text-sm mt-1">
              {errors[`${prefix}_cpf` as keyof typeof errors]?.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">RG</label>
          <input
            {...register(`${prefix}_rg` as any)}
            className="input"
            placeholder="00.000.000-0"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">Email {required && '*'}</label>
          <input
            type="email"
            {...register(`${prefix}_email` as any, {
              ...(required ? { required: 'Campo obrigatório' } : {}),
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Email inválido',
              },
            })}
            className="input"
            placeholder="representante@email.com"
          />
          {errors[`${prefix}_email` as keyof typeof errors] && (
            <p className="text-red-500 text-sm mt-1">
              {errors[`${prefix}_email` as keyof typeof errors]?.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">Telefone</label>
          <input
            {...register(`${prefix}_telefone` as any)}
            className="input"
            placeholder="(11) 99999-9999"
          />
        </div>

        <div>
          <label className="label">Cargo</label>
          <input
            {...register(`${prefix}_cargo` as any)}
            className="input"
            placeholder="Diretor, Sócio, etc."
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6">
        <Users className="w-6 h-6 text-primary-600" />
        <h2 className="text-2xl font-bold">Representantes Legais</h2>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <RepresentativeFields prefix="rep1" required />

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => setHasSecondRep(!hasSecondRep)}
            className="btn btn-secondary flex items-center gap-2"
          >
            {hasSecondRep ? (
              <>
                <Minus className="w-4 h-4" />
                Remover Segundo Representante
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Adicionar Segundo Representante
              </>
            )}
          </button>
        </div>

        {hasSecondRep && <RepresentativeFields prefix="rep2" />}

        <div className="flex justify-end pt-4">
          <button type="submit" className="btn btn-primary">
            Continuar
          </button>
        </div>
      </form>
    </div>
  );
};
