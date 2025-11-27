export interface CompanyData {
    cnpj: string;
    razaoSocial: string;
    nomeFantasia?: string;
    email: string;
    telefone?: string;
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
    situacaoCadastral?: string;
    dataAbertura?: string;
    qsa?: QSAMember[];
}
export interface QSAMember {
    nome: string;
    qualificacao: string;
    cpf?: string;
}
export interface RepresentativeData {
    nome: string;
    cpf: string;
    rg?: string;
    email: string;
    telefone?: string;
    cargo?: string;
    ordem: number;
    isProcuracao?: boolean;
}
export interface ContractData {
    templateType: string;
    quantidadePotencialVidas: number;
    totalVidasPrometidas: number;
    cashback: string;
    cronogramaImplantacao?: string;
    selectedTemplates?: string[];
}
export interface CreateContractRequest {
    company: CompanyData;
    representatives: RepresentativeData[];
    contractDetails: ContractData;
}
export interface ContractResponse {
    id: string;
    status: 'draft' | 'sent' | 'signed' | 'completed' | 'error';
    localFilePath?: string;
    clicksignDocumentKey?: string;
    clicksignRequestKey?: string;
    signedDocumentUrl?: string;
    createdAt: string;
    updatedAt: string;
    documents?: Array<{
        id: string;
        filePath: string;
        fileName: string;
        templateName?: string;
    }>;
    hubspotDealId?: string;
}
export interface ClickSignSendRequest {
    contractIds: string[];
    customMessage?: string;
}
export interface ClickSignSendResponse {
    success: boolean;
    contracts: Array<{
        contractId: string;
        clicksignDocumentKey: string;
        clicksignRequestKey: string;
        signatureUrl: string;
    }>;
    errors?: Array<{
        contractId: string;
        error: string;
    }>;
}
export interface BrasilAPIQSA {
    identificador_de_socio: number;
    nome_socio: string;
    cnpj_cpf_do_socio: string;
    codigo_qualificacao_socio: number;
    percentual_capital_social: number;
    data_entrada_sociedade: string;
    cpf_representante_legal?: string;
    nome_representante_legal?: string;
    codigo_qualificacao_representante_legal?: number;
    qualificacao_socio?: string;
}
export interface BrasilAPIResponse {
    cnpj: string;
    razao_social: string;
    nome_fantasia: string;
    cnae_fiscal: number;
    cnae_fiscal_descricao: string;
    data_inicio_atividade: string;
    localizacao: string;
    tipo_logradouro: string;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    uf: string;
    codigo_municipio: number;
    municipio: string;
    ddd_telefone_1: string;
    ddd_telefone_2: string;
    ddd_fax: string;
    qualificacao_do_responsavel: number;
    capital_social: number;
    porte: string;
    opcao_pelo_simples: boolean;
    data_opcao_pelo_simples: string;
    data_exclusao_do_simples: string;
    opcao_pelo_mei: boolean;
    situacao_especial: string;
    data_situacao_especial: string;
    situacao_cadastral: number;
    data_situacao_cadastral: string;
    motivo_situacao_cadastral: number;
    cidade_exterior: string;
    pais: string;
    codigo_natureza_juridica: number;
    tipo: string;
    qsa?: BrasilAPIQSA[];
}
export interface ApiError {
    message: string;
    code?: string;
    details?: any;
}
//# sourceMappingURL=index.d.ts.map