import { useState, useEffect } from 'react';
import { Search, Plus, FileText, Download, X, Send } from 'lucide-react';
import axios from 'axios';

interface Contract {
  id: string;
  company: {
    nomeFantasia: string;
    cnpj: string;
  };
  status: string;
  createdAt: string;
  totalVidasPrometidas: number;
  cashback: number;
  clicksignDocumentKey?: string;
  localFilePath?: string;
}

interface NewContractForm {
  company: {
    nomeFantasia: string;
    razaoSocial: string;
    cnpj: string;
    endereco: string;
    telefone: string;
    email: string;
  };
  representatives: Array<{
    nome: string;
    email: string;
    cpf: string;
    cargo: string;
  }>;
  contractDetails: {
    quantidadePotencialVidas: number;
    totalVidasPrometidas: number;
    cashback: number;
    cronogramaImplantacao?: string;
  };
}

export function Contracts() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewContractModal, setShowNewContractModal] = useState(false);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchingCNPJ, setSearchingCNPJ] = useState(false);

  const [newContract, setNewContract] = useState<NewContractForm>({
    company: {
      nomeFantasia: '',
      razaoSocial: '',
      cnpj: '',
      endereco: '',
      telefone: '',
      email: '',
    },
    representatives: [
      {
        nome: '',
        email: '',
        cpf: '',
        cargo: 'Representante Legal',
      },
    ],
    contractDetails: {
      quantidadePotencialVidas: 0,
      totalVidasPrometidas: 0,
      cashback: 0,
      cronogramaImplantacao: '',
    },
  });

  // Load contracts from backend
  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/contracts');
      if (response.data.success) {
        setContracts(response.data.data);
      }
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
      alert('Erro ao carregar contratos. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'signed':
        return 'bg-green-100 text-green-700';
      case 'sent':
        return 'bg-blue-100 text-blue-700';
      case 'draft':
        return 'bg-yellow-100 text-yellow-700';
      case 'canceled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      draft: 'Rascunho',
      sent: 'Enviado',
      signed: 'Assinado',
      canceled: 'Cancelado',
    };
    return labels[status] || status;
  };

  const handleCreateContract = async () => {
    try {
      // Validações básicas
      if (!newContract.company.nomeFantasia || !newContract.company.cnpj) {
        alert('Por favor, preencha os campos obrigatórios da empresa.');
        return;
      }

      if (newContract.representatives.some(rep => !rep.nome || !rep.email || !rep.cpf)) {
        alert('Por favor, preencha todos os dados dos representantes.');
        return;
      }

      const response = await axios.post('/api/contracts', newContract);

      if (response.data.success) {
        alert('Contrato criado com sucesso!');
        setShowNewContractModal(false);
        loadContracts(); // Reload contracts list

        // Reset form
        setNewContract({
          company: {
            nomeFantasia: '',
            razaoSocial: '',
            cnpj: '',
            endereco: '',
            telefone: '',
            email: '',
          },
          representatives: [
            {
              nome: '',
              email: '',
              cpf: '',
              cargo: 'Representante Legal',
            },
          ],
          contractDetails: {
            quantidadePotencialVidas: 0,
            totalVidasPrometidas: 0,
            cashback: 0,
            cronogramaImplantacao: '',
          },
        });
      }
    } catch (error: any) {
      console.error('Erro ao criar contrato:', error);
      alert(`Erro ao criar contrato: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleViewContract = async (contract: Contract) => {
    try {
      const response = await axios.get(`/api/contracts/${contract.id}`);
      if (response.data.success) {
        const data = response.data.data;
        alert(
          `Contrato: ${data.company.nomeFantasia}\n` +
          `CNPJ: ${data.company.cnpj}\n` +
          `Status: ${getStatusLabel(data.status)}\n` +
          `Vidas Prometidas: ${data.totalVidasPrometidas}\n` +
          `Cashback: ${data.cashback}%`
        );
      }
    } catch (error) {
      console.error('Erro ao visualizar contrato:', error);
      alert('Erro ao visualizar contrato.');
    }
  };

  const handleDownloadContract = async (contract: Contract) => {
    try {
      if (!contract.localFilePath) {
        alert('Arquivo do contrato não disponível.');
        return;
      }

      // Download file
      const response = await axios.get(`/api${contract.localFilePath}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contrato_${contract.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Erro ao baixar contrato:', error);
      alert('Erro ao baixar contrato.');
    }
  };

  const handleSendToClickSign = async (contract: Contract) => {
    try {
      if (contract.clicksignDocumentKey) {
        alert('Este contrato já foi enviado para assinatura.');
        return;
      }

      if (!contract.localFilePath) {
        alert('Arquivo do contrato não disponível.');
        return;
      }

      const response = await axios.post('/api/contracts/send-clicksign', {
        contractIds: [contract.id],
        customMessage: 'Por favor, assine o contrato.',
      });

      if (response.data.success) {
        alert('Contrato enviado para assinatura com sucesso!');
        loadContracts(); // Reload to update status
      }
    } catch (error: any) {
      console.error('Erro ao enviar para ClickSign:', error);
      alert(`Erro ao enviar para assinatura: ${error.response?.data?.message || error.message}`);
    }
  };

  const addRepresentative = () => {
    setNewContract({
      ...newContract,
      representatives: [
        ...newContract.representatives,
        {
          nome: '',
          email: '',
          cpf: '',
          cargo: 'Representante Legal',
        },
      ],
    });
  };

  const removeRepresentative = (index: number) => {
    setNewContract({
      ...newContract,
      representatives: newContract.representatives.filter((_, i) => i !== index),
    });
  };

  const handleCNPJSearch = async (cnpj: string) => {
    // Limpar formatação do CNPJ (remover pontos, barras e traços)
    const cleanCNPJ = cnpj.replace(/[^\d]/g, '');

    // Validar se tem 14 dígitos
    if (cleanCNPJ.length !== 14) {
      return;
    }

    try {
      setSearchingCNPJ(true);

      // Usar a API de consulta CNPJ do sistema
      const response = await axios.get(`/api/company/search/${cleanCNPJ}`);

      if (response.data && response.data.data) {
        const data = response.data.data;

        // Montar endereço completo a partir dos campos separados
        const enderecoCompleto = [
          data.logradouro,
          data.numero,
          data.complemento,
          data.bairro,
          data.cidade,
          data.uf ? `${data.cidade} - ${data.uf}` : data.cidade,
          data.cep ? `CEP: ${data.cep}` : '',
        ]
          .filter(Boolean)
          .join(', ')
          .replace(', , ', ', ')
          .trim();

        // Preencher os campos da empresa com os dados retornados
        setNewContract({
          ...newContract,
          company: {
            nomeFantasia: data.nomeFantasia || data.razaoSocial || '',
            razaoSocial: data.razaoSocial || '',
            cnpj: cnpj,
            endereco: enderecoCompleto || '',
            telefone: data.telefone || '',
            email: data.email || '',
          },
        });

        alert('Dados da empresa carregados com sucesso!');
      }
    } catch (error: any) {
      console.error('Erro ao buscar CNPJ:', error);
      alert('Erro ao buscar dados do CNPJ. Por favor, preencha manualmente.');
    } finally {
      setSearchingCNPJ(false);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Emissão de Contratos</h1>
            <p className="text-gray-600 mt-2">Gerencie e crie novos contratos</p>
          </div>
          <button
            onClick={() => setShowNewContractModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Novo Contrato
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por empresa ou CNPJ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos os Status</option>
            <option value="draft">Rascunho</option>
            <option value="sent">Enviado</option>
            <option value="signed">Assinado</option>
            <option value="canceled">Cancelado</option>
          </select>
        </div>
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Carregando contratos...</p>
          </div>
        ) : contracts.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum contrato encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">Comece criando um novo contrato.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Empresa</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">CNPJ</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Status</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Data</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Vidas</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Cashback</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {contracts
                .filter(
                  (contract) =>
                    (statusFilter === 'all' || contract.status === statusFilter) &&
                    (contract.company.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      contract.company.cnpj.includes(searchTerm))
                )
                .map((contract) => (
                  <tr key={contract.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="text-blue-600" size={20} />
                        </div>
                        <span className="font-medium text-gray-900">{contract.company.nomeFantasia}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{contract.company.cnpj}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(contract.status)}`}>
                        {getStatusLabel(contract.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(contract.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{contract.totalVidasPrometidas}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{contract.cashback}%</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewContract(contract)}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Visualizar"
                        >
                          <FileText size={18} />
                        </button>
                        {contract.localFilePath && (
                          <button
                            onClick={() => handleDownloadContract(contract)}
                            className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Baixar PDF"
                          >
                            <Download size={18} />
                          </button>
                        )}
                        {contract.status === 'draft' && contract.localFilePath && (
                          <button
                            onClick={() => handleSendToClickSign(contract)}
                            className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Enviar para Assinatura"
                          >
                            <Send size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>

      {/* New Contract Modal */}
      {showNewContractModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Novo Contrato</h2>
              <button
                onClick={() => setShowNewContractModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Dados da Empresa */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Dados da Empresa</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome Fantasia *
                    </label>
                    <input
                      type="text"
                      value={newContract.company.nomeFantasia}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          company: { ...newContract.company, nomeFantasia: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: ACME Corporation"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Razão Social *
                    </label>
                    <input
                      type="text"
                      value={newContract.company.razaoSocial}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          company: { ...newContract.company, razaoSocial: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: ACME Corporation LTDA"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">CNPJ *</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newContract.company.cnpj}
                        onChange={(e) =>
                          setNewContract({
                            ...newContract,
                            company: { ...newContract.company, cnpj: e.target.value },
                          })
                        }
                        onBlur={(e) => {
                          const cnpj = e.target.value.replace(/[^\d]/g, '');
                          if (cnpj.length === 14) {
                            handleCNPJSearch(e.target.value);
                          }
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="00.000.000/0000-00"
                      />
                      <button
                        type="button"
                        onClick={() => handleCNPJSearch(newContract.company.cnpj)}
                        disabled={searchingCNPJ}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                        title="Buscar dados da empresa"
                      >
                        {searchingCNPJ ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                          <Search size={20} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                    <input
                      type="text"
                      value={newContract.company.telefone}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          company: { ...newContract.company, telefone: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="(11) 98765-4321"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Endereço</label>
                    <input
                      type="text"
                      value={newContract.company.endereco}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          company: { ...newContract.company, endereco: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Rua, número, bairro, cidade - UF"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={newContract.company.email}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          company: { ...newContract.company, email: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="contato@empresa.com"
                    />
                  </div>
                </div>
              </div>

              {/* Representantes */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Representantes</h3>
                  <button
                    type="button"
                    onClick={addRepresentative}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    + Adicionar
                  </button>
                </div>
                {newContract.representatives.map((rep, index) => (
                  <div key={index} className="mb-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-sm font-medium text-gray-700">Representante {index + 1}</h4>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => removeRepresentative(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nome *</label>
                        <input
                          type="text"
                          value={rep.nome}
                          onChange={(e) => {
                            const updated = [...newContract.representatives];
                            updated[index].nome = e.target.value;
                            setNewContract({ ...newContract, representatives: updated });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="João Silva"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                        <input
                          type="email"
                          value={rep.email}
                          onChange={(e) => {
                            const updated = [...newContract.representatives];
                            updated[index].email = e.target.value;
                            setNewContract({ ...newContract, representatives: updated });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="joao@empresa.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CPF *</label>
                        <input
                          type="text"
                          value={rep.cpf}
                          onChange={(e) => {
                            const updated = [...newContract.representatives];
                            updated[index].cpf = e.target.value;
                            setNewContract({ ...newContract, representatives: updated });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="000.000.000-00"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cargo</label>
                        <input
                          type="text"
                          value={rep.cargo}
                          onChange={(e) => {
                            const updated = [...newContract.representatives];
                            updated[index].cargo = e.target.value;
                            setNewContract({ ...newContract, representatives: updated });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Representante Legal"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Detalhes do Contrato */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalhes do Contrato</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantidade Potencial de Vidas
                    </label>
                    <input
                      type="number"
                      value={newContract.contractDetails.quantidadePotencialVidas}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          contractDetails: {
                            ...newContract.contractDetails,
                            quantidadePotencialVidas: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total de Vidas Prometidas
                    </label>
                    <input
                      type="number"
                      value={newContract.contractDetails.totalVidasPrometidas}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          contractDetails: {
                            ...newContract.contractDetails,
                            totalVidasPrometidas: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Cashback (%)</label>
                    <input
                      type="number"
                      value={newContract.contractDetails.cashback}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          contractDetails: {
                            ...newContract.contractDetails,
                            cashback: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cronograma de Implantação
                    </label>
                    <input
                      type="text"
                      value={newContract.contractDetails.cronogramaImplantacao}
                      onChange={(e) =>
                        setNewContract({
                          ...newContract,
                          contractDetails: {
                            ...newContract.contractDetails,
                            cronogramaImplantacao: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: 30 dias"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowNewContractModal(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateContract}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Criar Contrato
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
