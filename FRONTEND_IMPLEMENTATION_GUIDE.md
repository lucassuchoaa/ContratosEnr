# 🎨 Frontend Implementation Guide - Sistema CNPJ

## ✅ O Que Já Foi Feito

1. ✅ Dependências instaladas (`@tanstack/react-query`, `react-dropzone`, `react-hot-toast`)
2. ✅ React Query configurado no `main.tsx`
3. ✅ Toaster configurado para notificações
4. ✅ API Service completo criado (`cnpjApi.ts`) com todos os endpoints

## 📁 Estrutura de Arquivos a Criar

```
frontend/src/
├── pages/
│   ├── CNPJQuery.tsx          # Página principal de consulta CNPJ
│   └── AdminCNPJ.tsx           # Painel admin do sistema CNPJ
├── components/cnpj/
│   ├── CNPJQueryForm.tsx       # Formulário de consulta
│   ├── ResultsTable.tsx        # Tabela de resultados
│   ├── ExportButtons.tsx       # Botões Export Excel/HubSpot
│   ├── HubSpotExportModal.tsx  # Modal de export HubSpot
│   ├── StatsCard.tsx           # Card de estatísticas
│   └── UploadSpreadsheet.tsx   # Componente de upload
├── components/admin/
│   ├── UserManagement.tsx      # Gestão de usuários
│   ├── PreApprovalForm.tsx     # Pré-aprovação de emails
│   └── RoleManagement.tsx      # Visualização de roles
└── hooks/
    ├── useCNPJQuery.ts         # Hook de consulta CNPJ
    ├── useHubSpot.ts           # Hook HubSpot
    └── useAdmin.ts             # Hook admin
```

## 🔨 Implementação Passo a Passo

### 1. Criar Hook de Consulta CNPJ

**Arquivo:** `src/hooks/useCNPJQuery.ts`

```typescript
import { useMutation, useQuery } from '@tanstack/react-query';
import { cnpjApi, uploadApi } from '../services/cnpjApi';
import toast from 'react-hot-toast';

export function useCNPJQuery() {
  // Consultar CNPJs
  const searchMutation = useMutation({
    mutationFn: (cnpjs: string[]) => cnpjApi.search(cnpjs),
    onSuccess: (data) => {
      toast.success(`${data.total} CNPJs processados com sucesso!`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro ao consultar CNPJs');
    },
  });

  // Estatísticas
  const stats = useQuery({
    queryKey: ['cnpj-stats'],
    queryFn: () => cnpjApi.getStats(),
  });

  // Histórico
  const history = useQuery({
    queryKey: ['cnpj-history'],
    queryFn: () => cnpjApi.getHistory(),
  });

  // Upload planilha
  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadApi.uploadSpreadsheet(file),
    onSuccess: () => {
      toast.success('Planilha enviada! Processando...');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Erro no upload');
    },
  });

  // Export Excel
  const exportExcel = async (data: any[]) => {
    try {
      const blob = await cnpjApi.exportExcel(data);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `consulta_cnpj_${new Date().toISOString().split('T')[0]}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel baixado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar Excel');
    }
  };

  // Download template
  const downloadTemplate = async () => {
    try {
      const blob = await cnpjApi.downloadTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'template_cnpj.xlsx';
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Template baixado!');
    } catch (error) {
      toast.error('Erro ao baixar template');
    }
  };

  return {
    search: searchMutation.mutate,
    isSearching: searchMutation.isPending,
    searchData: searchMutation.data,
    stats: stats.data,
    history: history.data,
    upload: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
    exportExcel,
    downloadTemplate,
  };
}
```

### 2. Criar Página de Consulta CNPJ

**Arquivo:** `src/pages/CNPJQuery.tsx`

```typescript
import React, { useState } from 'react';
import { CNPJQueryForm } from '../components/cnpj/CNPJQueryForm';
import { ResultsTable } from '../components/cnpj/ResultsTable';
import { StatsCard } from '../components/cnpj/StatsCard';
import { useCNPJQuery } from '../hooks/useCNPJQuery';

export function CNPJQuery() {
  const { search, isSearching, searchData, stats, exportExcel } = useCNPJQuery();
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = (cnpjs: string[]) => {
    search(cnpjs, {
      onSuccess: (data) => {
        setResults(data.data);
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Consulta CNPJ Avançada
          </h1>
          <p className="text-gray-600 mt-2">
            Consulte dados completos de empresas com enriquecimento de informações
          </p>
        </div>

        {/* Estatísticas */}
        <div className="mb-8">
          <StatsCard stats={stats} />
        </div>

        {/* Formulário */}
        <div className="mb-8">
          <CNPJQueryForm onSearch={handleSearch} isLoading={isSearching} />
        </div>

        {/* Resultados */}
        {results.length > 0 && (
          <ResultsTable
            data={results}
            onExportExcel={() => exportExcel(results)}
          />
        )}
      </div>
    </div>
  );
}
```

### 3. Componente de Formulário

**Arquivo:** `src/components/cnpj/CNPJQueryForm.tsx`

```typescript
import React, { useState } from 'react';
import { UploadSpreadsheet } from './UploadSpreadsheet';
import { useCNPJQuery } from '../../hooks/useCNPJQuery';

interface Props {
  onSearch: (cnpjs: string[]) => void;
  isLoading: boolean;
}

export function CNPJQueryForm({ onSearch, isLoading }: Props) {
  const [mode, setMode] = useState<'single' | 'multiple' | 'upload'>('single');
  const [cnpj, setCnpj] = useState('');
  const [cnpjs, setCnpjs] = useState('');
  const { downloadTemplate } = useCNPJQuery();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let cnpjList: string[] = [];

    if (mode === 'single') {
      cnpjList = [cnpj.trim()];
    } else if (mode === 'multiple') {
      cnpjList = cnpjs
        .split('\n')
        .map(c => c.trim())
        .filter(c => c.length > 0);
    }

    if (cnpjList.length === 0) {
      alert('Informe ao menos um CNPJ');
      return;
    }

    onSearch(cnpjList);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-4">
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`px-4 py-2 rounded ${mode === 'single' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            CNPJ Único
          </button>
          <button
            type="button"
            onClick={() => setMode('multiple')}
            className={`px-4 py-2 rounded ${mode === 'multiple' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Múltiplos CNPJs
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-4 py-2 rounded ${mode === 'upload' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Upload Planilha
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div>
          <button
            onClick={downloadTemplate}
            className="mb-4 text-blue-600 hover:underline"
          >
            📥 Baixar Template
          </button>
          <UploadSpreadsheet />
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {mode === 'single' ? (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                CNPJ
              </label>
              <input
                type="text"
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                placeholder="00.000.000/0001-91"
                className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          ) : (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                CNPJs (um por linha)
              </label>
              <textarea
                value={cnpjs}
                onChange={(e) => setCnpjs(e.target.value)}
                placeholder={'00.000.000/0001-91\n11.222.333/0001-44'}
                rows={6}
                className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Consultando...' : 'Consultar CNPJs'}
          </button>
        </form>
      )}
    </div>
  );
}
```

### 4. Componente de Tabela de Resultados

**Arquivo:** `src/components/cnpj/ResultsTable.tsx`

```typescript
import React from 'react';
import { ExportButtons } from './ExportButtons';

interface Props {
  data: any[];
  onExportExcel: () => void;
}

export function ResultsTable({ data, onExportExcel }: Props) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">
          Resultados ({data.length} empresas)
        </h2>
        <ExportButtons data={data} onExportExcel={onExportExcel} />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 text-left">CNPJ</th>
              <th className="px-4 py-2 text-left">Razão Social</th>
              <th className="px-4 py-2 text-left">Situação</th>
              <th className="px-4 py-2 text-left">Representantes</th>
              <th className="px-4 py-2 text-left">Telefones</th>
              <th className="px-4 py-2 text-left">Funcionários</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2 font-mono text-sm">{item.cnpj}</td>
                <td className="px-4 py-2">{item.razaoSocial}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-1 rounded text-xs ${
                    item.situacao === 'ATIVA' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {item.situacao}
                  </span>
                </td>
                <td className="px-4 py-2">
                  {item.representantes.slice(0, 2).map((rep: any, i: number) => (
                    <div key={i} className="text-sm">
                      {rep.nome}
                      {rep.linkedinUrl && (
                        <a
                          href={rep.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 text-blue-600"
                        >
                          🔗
                        </a>
                      )}
                    </div>
                  ))}
                </td>
                <td className="px-4 py-2 text-sm">
                  {item.telefones.slice(0, 2).join(', ')}
                </td>
                <td className="px-4 py-2 text-sm">
                  {item.numeroFuncionarios || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### 5. Adicionar Rotas no App.tsx

```typescript
// Adicionar ao App.tsx
import { CNPJQuery } from './pages/CNPJQuery';

// Dentro de <Routes>
<Route
  path="/cnpj-query"
  element={
    <ProtectedRoute>
      <CNPJQuery />
    </ProtectedRoute>
  }
/>
```

## 🎨 Componentes Restantes (Simplificados)

Devido ao tamanho, aqui estão as implementações simplificadas:

### StatsCard.tsx
```typescript
export function StatsCard({ stats }: any) {
  if (!stats) return null;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="grid grid-cols-4 gap-4">
        <div>
          <div className="text-sm text-gray-600">Limite Mensal</div>
          <div className="text-2xl font-bold">
            {stats.monthlyLimit || '∞'}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Uso Atual</div>
          <div className="text-2xl font-bold">{stats.currentMonthUsage}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Restante</div>
          <div className="text-2xl font-bold">
            {stats.remaining || '∞'}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Total</div>
          <div className="text-2xl font-bold">{stats.totalQueries}</div>
        </div>
      </div>
    </div>
  );
}
```

### ExportButtons.tsx
```typescript
import { useState } from 'react';
import { HubSpotExportModal } from './HubSpotExportModal';

export function ExportButtons({ data, onExportExcel }: any) {
  const [showHubSpot, setShowHubSpot] = useState(false);

  return (
    <>
      <div className="flex gap-2">
        <button
          onClick={onExportExcel}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          📊 Exportar Excel
        </button>
        <button
          onClick={() => setShowHubSpot(true)}
          className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
        >
          🚀 Exportar HubSpot
        </button>
      </div>

      {showHubSpot && (
        <HubSpotExportModal
          data={data}
          onClose={() => setShowHubSpot(false)}
        />
      )}
    </>
  );
}
```

## ✅ Checklist de Implementação

- [x] Dependências instaladas
- [x] React Query configurado
- [x] API Service criado
- [ ] Hooks criados (useCNPJQuery, useHubSpot)
- [ ] Páginas criadas (CNPJQuery, AdminCNPJ)
- [ ] Componentes CNPJ criados (Form, Table, Stats, Upload)
- [ ] Modal HubSpot criado
- [ ] Componentes Admin criados
- [ ] Rotas atualizadas
- [ ] Navegação atualizada
- [ ] Testes end-to-end

## 🚀 Próximos Passos

1. Criar os hooks conforme exemplos acima
2. Criar os componentes de UI
3. Adicionar rotas no App.tsx
4. Atualizar navegação
5. Testar localmente

## 📝 Notas Importantes

- Todos os componentes usam Tailwind CSS para estilização
- Toast notifications já configuradas
- API já está 100% funcional no backend
- Sistema de autenticação JWT já funciona

---

**Status**: Backend 100% ✅ | Frontend 15% 🔨

Para completar o frontend, implemente os arquivos acima seguindo os exemplos fornecidos.
