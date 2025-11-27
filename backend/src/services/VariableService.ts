interface Variable {
  name: string;
  description: string;
  example: string;
}

const AVAILABLE_VARIABLES: Variable[] = [
  { name: '{{cnpj}}', description: 'CNPJ da empresa', example: '12.345.678/0001-90' },
  { name: '{{razaoSocial}}', description: 'Razão Social', example: 'Empresa LTDA' },
  { name: '{{nomeFantasia}}', description: 'Nome Fantasia', example: 'Empresa' },
  { name: '{{endereco}}', description: 'Endereço completo', example: 'Rua X, 123, Bairro, Cidade/UF' },
  { name: '{{logradouro}}', description: 'Logradouro', example: 'Rua Exemplo' },
  { name: '{{numero}}', description: 'Número', example: '123' },
  { name: '{{complemento}}', description: 'Complemento', example: 'Sala 456' },
  { name: '{{bairro}}', description: 'Bairro', example: 'Centro' },
  { name: '{{cidade}}', description: 'Cidade', example: 'São Paulo' },
  { name: '{{estado}}', description: 'UF', example: 'SP' },
  { name: '{{cep}}', description: 'CEP', example: '01234-567' },
  { name: '{{email}}', description: 'Email da empresa', example: 'contato@empresa.com' },
  { name: '{{telefone}}', description: 'Telefone', example: '(11) 98765-4321' },
  { name: '{{rep1_nome}}', description: 'Nome representante 1', example: 'João Silva' },
  { name: '{{rep1_cpf}}', description: 'CPF representante 1', example: '123.456.789-00' },
  { name: '{{rep1_email}}', description: 'Email representante 1', example: 'joao@empresa.com' },
  { name: '{{rep1_telefone}}', description: 'Telefone representante 1', example: '(11) 91234-5678' },
  { name: '{{rep2_nome}}', description: 'Nome representante 2', example: 'Maria Santos' },
  { name: '{{rep2_cpf}}', description: 'CPF representante 2', example: '987.654.321-00' },
  { name: '{{rep2_email}}', description: 'Email representante 2', example: 'maria@empresa.com' },
  { name: '{{rep2_telefone}}', description: 'Telefone representante 2', example: '(11) 98765-4321' },
  { name: '{{potentialLives}}', description: 'Vidas potenciais', example: '500' },
  { name: '{{promisedLives}}', description: 'Vidas prometidas', example: '300' },
  { name: '{{cashback}}', description: 'Cashback', example: 'R$ 5.000,00' },
  { name: '{{implementationSchedule}}', description: 'Cronograma de implantação', example: '30 dias' },
  { name: '{{dataAtual}}', description: 'Data atual por extenso', example: '21 de outubro de 2025' },
  { name: '{{dataAtualCurta}}', description: 'Data atual formato curto', example: '21/10/2025' },
  { name: '{{mesAno}}', description: 'Mês e ano por extenso', example: 'Outubro de 2025' },
];

export default class VariableService {
  static getAvailableVariables(): Variable[] {
    return AVAILABLE_VARIABLES;
  }

  static extractVariablesFromContent(content: string): string[] {
    const regex = /\{\{(\w+)\}\}/g;
    const matches = content.matchAll(regex);
    return Array.from(new Set(Array.from(matches).map((m) => `{{${m[1]}}}`)));
  }

  static prepareDataForTemplate(data: any): Record<string, string> {
    const prepared: Record<string, string> = {};

    // Dados da empresa
    if (data.company) {
      prepared.cnpj = data.company.cnpj || '';
      prepared.razaoSocial = data.company.razaoSocial || '';
      prepared.nomeFantasia = data.company.nomeFantasia || '';
      prepared.logradouro = data.company.logradouro || '';
      prepared.numero = data.company.numero || '';
      prepared.complemento = data.company.complemento || '';
      prepared.bairro = data.company.bairro || '';
      prepared.cidade = data.company.cidade || '';
      prepared.estado = data.company.uf || '';
      prepared.cep = data.company.cep || '';
      prepared.email = data.company.email || '';
      prepared.telefone = data.company.telefone || '';
      prepared.endereco = `${data.company.logradouro}, ${data.company.numero}${
        data.company.complemento ? ', ' + data.company.complemento : ''
      }, ${data.company.bairro}, ${data.company.cidade}/${data.company.uf}`;
    }

    // Representantes
    if (data.representatives && data.representatives.length > 0) {
      const rep1 = data.representatives[0];
      prepared.rep1_nome = rep1.nome || '';
      prepared.rep1_cpf = rep1.cpf || '';
      prepared.rep1_email = rep1.email || '';
      prepared.rep1_telefone = rep1.telefone || '';

      if (data.representatives.length > 1) {
        const rep2 = data.representatives[1];
        prepared.rep2_nome = rep2.nome || '';
        prepared.rep2_cpf = rep2.cpf || '';
        prepared.rep2_email = rep2.email || '';
        prepared.rep2_telefone = rep2.telefone || '';
      }
    }

    // Detalhes do contrato
    if (data.contractDetails) {
      prepared.potentialLives = data.contractDetails.potentialLives?.toString() || '';
      prepared.promisedLives = data.contractDetails.promisedLives?.toString() || '';
      prepared.cashback = data.contractDetails.cashback || '';
      prepared.implementationSchedule = data.contractDetails.implementationSchedule || '';
    }

    // Datas
    const now = new Date();
    const meses = [
      'janeiro',
      'fevereiro',
      'março',
      'abril',
      'maio',
      'junho',
      'julho',
      'agosto',
      'setembro',
      'outubro',
      'novembro',
      'dezembro',
    ];

    prepared.dataAtualCurta = now.toLocaleDateString('pt-BR');
    prepared.dataAtual = `${now.getDate()} de ${meses[now.getMonth()]} de ${now.getFullYear()}`;
    prepared.mesAno = `${meses[now.getMonth()].charAt(0).toUpperCase() + meses[now.getMonth()].slice(1)} de ${now.getFullYear()}`;

    return prepared;
  }
}
