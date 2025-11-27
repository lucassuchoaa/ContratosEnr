import React, { useState } from 'react';
import { CNPJSearch } from './CNPJSearch';
import { CompanyForm } from './CompanyForm';
import { QSARepresentativesForm } from './QSARepresentativesForm';
import { ContractDetailsForm } from './ContractDetailsForm';
import { ContractPreview } from './ContractPreview';
import { SuccessScreen } from './SuccessScreen';
import { contractService } from '../services/api';
import {
  CompanyData,
  RepresentativeData,
  ContractData,
  ContractResponse,
  ClickSignSendResponse,
} from '../../../shared/types';
import { Loader2 } from 'lucide-react';

type Step = 'search' | 'company' | 'representatives' | 'contract-details' | 'preview' | 'success';

export const PublicContractFlow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>('search');
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [representatives, setRepresentatives] = useState<RepresentativeData[]>([]);
  const [generatedContract, setGeneratedContract] = useState<ContractResponse | null>(null);
  const [sendResponse, setSendResponse] = useState<ClickSignSendResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompanyFound = (company: CompanyData) => {
    setCompanyData(company);
    setCurrentStep('company');
  };

  const handleCompanyConfirmed = (company: CompanyData) => {
    setCompanyData(company);
    setCurrentStep('representatives');
  };

  const handleRepresentativesSubmit = (reps: RepresentativeData[]) => {
    setRepresentatives(reps);
    setCurrentStep('contract-details');
  };

  const handleContractDetailsSubmit = async (contractData: ContractData) => {
    if (!companyData || representatives.length === 0) return;

    setLoading(true);
    setError('');

    try {
      const contract = await contractService.create({
        company: companyData,
        representatives,
        contractDetails: contractData,
      });

      setGeneratedContract(contract);
      setCurrentStep('preview');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao gerar contrato');
    } finally {
      setLoading(false);
    }
  };

  const handleSendSuccess = (response: ClickSignSendResponse) => {
    setSendResponse(response);
    setCurrentStep('success');
  };

  const handleNewContract = () => {
    setCurrentStep('search');
    setCompanyData(null);
    setRepresentatives([]);
    setGeneratedContract(null);
    setSendResponse(null);
    setError('');
  };

  const getStepNumber = (step: Step): number => {
    const steps: Step[] = ['search', 'company', 'representatives', 'contract-details', 'preview', 'success'];
    return steps.indexOf(step) + 1;
  };

  const totalSteps = 5; // Não conta 'success' como step

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Sistema de Gestão de Contratos
          </h1>
          <p className="text-lg text-gray-600">
            Geração e assinatura digital de contratos integrada
          </p>
        </div>

        {/* Progress Steps */}
        {currentStep !== 'success' && (
          <div className="mb-8">
            <div className="flex items-center justify-between max-w-3xl mx-auto">
              {['Busca', 'Empresa', 'Representantes', 'Detalhes', 'Envio'].map((label, index) => {
                const stepNum = index + 1;
                const isActive = stepNum === getStepNumber(currentStep);
                const isCompleted = stepNum < getStepNumber(currentStep);

                return (
                  <div key={label} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                          isCompleted
                            ? 'bg-green-500 text-white'
                            : isActive
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-300 text-gray-600'
                        }`}
                      >
                        {stepNum}
                      </div>
                      <span className="text-xs mt-1 text-gray-600 hidden sm:block">{label}</span>
                    </div>
                    {index < 4 && (
                      <div
                        className={`h-1 flex-1 mx-2 ${
                          isCompleted ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary-600" />
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Steps Content */}
        {!loading && (
          <>
            {currentStep === 'search' && (
              <CNPJSearch onCompanyFound={handleCompanyFound} />
            )}

            {currentStep === 'company' && companyData && (
              <CompanyForm
                initialData={companyData}
                onSubmit={handleCompanyConfirmed}
              />
            )}

            {currentStep === 'representatives' && companyData && (
              <QSARepresentativesForm
                onSubmit={handleRepresentativesSubmit}
                qsaMembers={companyData.qsa}
              />
            )}

            {currentStep === 'contract-details' && (
              <ContractDetailsForm onSubmit={handleContractDetailsSubmit} />
            )}

            {currentStep === 'preview' && generatedContract && (
              <ContractPreview
                contract={generatedContract}
                onSendSuccess={handleSendSuccess}
              />
            )}

            {currentStep === 'success' && sendResponse && (
              <SuccessScreen
                sendResponse={sendResponse}
                onNewContract={handleNewContract}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};
