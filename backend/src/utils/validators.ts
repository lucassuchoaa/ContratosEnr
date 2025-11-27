import Joi from 'joi';

// CNPJ validator
export const validateCNPJ = (cnpj: string): boolean => {
  const cleaned = cnpj.replace(/[^\d]/g, '');

  if (cleaned.length !== 14) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  let sum = 0;
  let pos = 5;

  for (let i = 0; i < 12; i++) {
    sum += parseInt(cleaned.charAt(i)) * pos;
    pos = pos === 2 ? 9 : pos - 1;
  }

  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (result !== parseInt(cleaned.charAt(12))) return false;

  sum = 0;
  pos = 6;

  for (let i = 0; i < 13; i++) {
    sum += parseInt(cleaned.charAt(i)) * pos;
    pos = pos === 2 ? 9 : pos - 1;
  }

  result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return result === parseInt(cleaned.charAt(13));
};

// CPF validator
export const validateCPF = (cpf: string): boolean => {
  const cleaned = cpf.replace(/[^\d]/g, '');

  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }

  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }

  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  return remainder === parseInt(cleaned.charAt(10));
};

// Format CNPJ
export const formatCNPJ = (cnpj: string): string => {
  const cleaned = cnpj.replace(/[^\d]/g, '');
  return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
};

// Format CPF
export const formatCPF = (cpf: string): string => {
  const cleaned = cpf.replace(/[^\d]/g, '');
  return cleaned.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
};

// Joi schemas
export const companySchema = Joi.object({
  cnpj: Joi.string().required().custom((value, helpers) => {
    if (!validateCNPJ(value)) {
      return helpers.error('any.invalid');
    }
    return value;
  }, 'CNPJ validation'),
  razaoSocial: Joi.string().required().min(3).max(255),
  nomeFantasia: Joi.string().optional().max(255),
  email: Joi.string().email().required(),
  telefone: Joi.string().optional().pattern(/^\d{10,11}$/),
  logradouro: Joi.string().required(),
  numero: Joi.string().required(),
  complemento: Joi.string().optional(),
  bairro: Joi.string().required(),
  cidade: Joi.string().required(),
  uf: Joi.string().required().length(2),
  cep: Joi.string().required().pattern(/^\d{8}$/),
  situacaoCadastral: Joi.string().optional(),
  dataAbertura: Joi.string().optional(),
});

export const representativeSchema = Joi.object({
  nome: Joi.string().required().min(3).max(255),
  cpf: Joi.string().required().custom((value, helpers) => {
    if (!validateCPF(value)) {
      return helpers.error('any.invalid');
    }
    return value;
  }, 'CPF validation'),
  rg: Joi.string().optional(),
  email: Joi.string().email().required(),
  telefone: Joi.string().optional(),
  cargo: Joi.string().optional(),
  ordem: Joi.number().integer().min(1).max(2).required(),
});

export const contractDataSchema = Joi.object({
  templateType: Joi.string().required(),
  quantidadePotencialVidas: Joi.number().integer().min(1).required(),
  totalVidasPrometidas: Joi.number().integer().min(1).required(),
  cashback: Joi.string().required(),
  cronogramaImplantacao: Joi.string().optional().allow(''),
});

export const createContractSchema = Joi.object({
  company: companySchema.required(),
  representatives: Joi.array().items(representativeSchema).min(1).max(2).required(),
  contractDetails: contractDataSchema.required(),
});

export const clicksignSendSchema = Joi.object({
  contractIds: Joi.array().items(Joi.string()).min(1).required(),
  customMessage: Joi.string().optional().allow(''),
});
