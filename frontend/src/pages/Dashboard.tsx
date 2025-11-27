import { FileText, Search, TrendingUp, Users } from 'lucide-react';

export function Dashboard() {
  const stats = [
    {
      title: 'Contratos Ativos',
      value: '24',
      change: '+12%',
      icon: <FileText className="text-blue-600" size={24} />,
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Consultas CNPJ',
      value: '156',
      change: '+8%',
      icon: <Search className="text-green-600" size={24} />,
      bgColor: 'bg-green-50',
    },
    {
      title: 'Taxa de Sucesso',
      value: '94%',
      change: '+2%',
      icon: <TrendingUp className="text-purple-600" size={24} />,
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Empresas Cadastradas',
      value: '87',
      change: '+15%',
      icon: <Users className="text-orange-600" size={24} />,
      bgColor: 'bg-orange-50',
    },
  ];

  const recentActivities = [
    { type: 'Contrato', description: 'Novo contrato gerado para ACME Corp', time: 'Há 2 horas' },
    { type: 'Consulta', description: 'Consulta CNPJ 12.345.678/0001-90', time: 'Há 4 horas' },
    { type: 'Exportação', description: 'Relatório Excel exportado', time: 'Há 1 dia' },
    { type: 'Configuração', description: 'API HubSpot configurada', time: 'Há 2 dias' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Visão geral do sistema de gestão de contratos</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                {stat.icon}
              </div>
              <span className="text-sm font-medium text-green-600">{stat.change}</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
            <p className="text-sm text-gray-600">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Atividades Recentes</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivities.map((activity, index) => (
            <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                      {activity.type}
                    </span>
                  </div>
                  <p className="text-gray-900">{activity.description}</p>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
