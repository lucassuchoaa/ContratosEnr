import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { RepresentativeData, QSAMember } from '../../../shared/types';
import { Users, Plus, Minus, CheckSquare, Square, AlertCircle } from 'lucide-react';

interface QSARepresentativesFormProps {
  onSubmit: (representatives: RepresentativeData[]) => void;
  qsaMembers?: QSAMember[];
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

export const QSARepresentativesForm: React.FC<QSARepresentativesFormProps> = ({
  onSubmit,
  qsaMembers = [],
}) => {
  const [selectedQSAIndex, setSelectedQSAIndex] = useState<number | null>(null);
  const [hasSecondRep, setHasSecondRep] = useState(false);
  const [hasProcuracao, setHasProcuracao] = useState(false);
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormData>();

  // Filtrar membros do QSA que podem ser representantes legais
  const validQSAMembers = qsaMembers.filter((member) => {
    // Verificar se tem CPF válido (11 dígitos) - se tiver, aceitar
    // Se não tiver CPF, também aceitar pois pode ser preenchido manualmente
    const hasCPF = member.cpf && member.cpf.length === 11;
    const noCPF = !member.cpf;

    // Verificar se o cargo é válido para representante legal
    const isValidRole = member.qualificacao && (
      member.qualificacao.includes('Administrador') ||
      member.qualificacao.includes('Diretor') ||
      member.qualificacao.includes('Presidente') ||
      member.qualificacao.includes('Sócio-Gerente') ||
      member.qualificacao.includes('Sócio')
    );

    // Aceitar se tiver cargo válido E (tiver CPF válido OU não tiver CPF)
    return isValidRole && (hasCPF || noCPF);
  });

  // Auto-preencher primeiro representante quando QSA estiver disponível
  useEffect(() => {
    if (validQSAMembers.length > 0 && selectedQSAIndex === null) {
      setSelectedQSAIndex(0);
      const firstMember = validQSAMembers[0];
      setValue('rep1_nome', firstMember.nome);
      if (firstMember.cpf) {
        setValue('rep1_cpf', formatCPF(firstMember.cpf));
      }
      if (firstMember.qualificacao) {
        setValue('rep1_cargo', firstMember.qualificacao);
      }
    }
  }, [validQSAMembers, selectedQSAIndex, setValue]);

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

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
    }
    return value;
  };

  const handleQSASelect = (index: number) => {
    setSelectedQSAIndex(index);
    const member = validQSAMembers[index];
    setValue('rep1_nome', member.nome);
    if (member.cpf) {
      setValue('rep1_cpf', formatCPF(member.cpf));
    }
    if (member.qualificacao) {
      setValue('rep1_cargo', member.qualificacao);
    }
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
        isProcuracao: false, // Primeiro representante sempre do QSA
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
        isProcuracao: hasProcuracao, // Segundo representante pode ser via procuração
      });
    }

    onSubmit(representatives);
  };

  const RepresentativeFields = ({
    prefix,
    required = false,
    isProcuracaoField = false,
  }: {
    prefix: 'rep1' | 'rep2';
    required?: boolean;
    isProcuracaoField?: boolean;
  }) => (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">
          {prefix === 'rep1' ? 'Representante Legal' : 'Segundo Representante'}
          {isProcuracaoField && hasProcuracao && (
            <span className="ml-2 text-sm text-blue-600 font-normal">
              (Via Procuração)
            </span>
          )}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="label">Nome Completo {required && '*'}</label>
          <input
            {...register(`${prefix}_nome` as any, required ? { required: 'Campo obrigatório' } : {})}
            className={`input ${prefix === 'rep1' && validQSAMembers.length > 0 ? 'bg-gray-100' : ''}`}
            placeholder="Nome completo do representante"
            readOnly={prefix === 'rep1' && validQSAMembers.length > 0}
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
            maxLength={15}
            onChange={(e) => {
              e.target.value = formatPhone(e.target.value);
            }}
          />
        </div>

        <div>
          <label className="label">Cargo</label>
          <input
            {...register(`${prefix}_cargo` as any)}
            className={`input ${prefix === 'rep1' && validQSAMembers.length > 0 ? 'bg-gray-100' : ''}`}
            placeholder="Diretor, Sócio, etc."
            readOnly={prefix === 'rep1' && validQSAMembers.length > 0}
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

      {/* QSA Members Selection */}
      {validQSAMembers.length > 0 && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">
                Representantes Encontrados no QSA
              </h3>
              <p className="text-sm text-blue-700">
                Encontramos {validQSAMembers.length} representante(s) legal(is) nos dados da empresa.
                Selecione o representante principal:
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {validQSAMembers.map((member, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleQSASelect(index)}
                className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                  selectedQSAIndex === index
                    ? 'border-blue-500 bg-blue-100'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  {selectedQSAIndex === index ? (
                    <CheckSquare className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{member.nome}</div>
                    <div className="text-sm text-gray-600">{member.qualificacao}</div>
                    {member.cpf && (
                      <div className="text-sm text-gray-500">CPF: {formatCPF(member.cpf)}</div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <RepresentativeFields prefix="rep1" required />

        {/* Checkbox para adicionar segundo representante */}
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

        {/* Checkbox para indicar procuração (apenas se houver segundo representante) */}
        {hasSecondRep && (
          <>
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <button
                type="button"
                onClick={() => setHasProcuracao(!hasProcuracao)}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                {hasProcuracao ? (
                  <CheckSquare className="w-5 h-5 text-primary-600" />
                ) : (
                  <Square className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <div className="flex-1">
                <label className="font-medium text-gray-900 cursor-pointer select-none">
                  O segundo representante possui procuração da empresa
                </label>
                <p className="text-sm text-gray-600 mt-1">
                  Marque esta opção se o segundo representante não consta no QSA e atua via procuração.
                </p>
              </div>
            </div>

            <RepresentativeFields prefix="rep2" isProcuracaoField={true} />
          </>
        )}

        <div className="flex justify-end pt-4">
          <button type="submit" className="btn btn-primary">
            Continuar
          </button>
        </div>
      </form>
    </div>
  );
};
