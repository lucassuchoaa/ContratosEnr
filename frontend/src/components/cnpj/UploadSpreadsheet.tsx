import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useCNPJQuery } from '../../hooks/useCNPJQuery';
import toast from 'react-hot-toast';

export function UploadSpreadsheet() {
  const { upload, isUploading } = useCNPJQuery();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) {
        toast.error('Formato de arquivo inválido. Use .xlsx ou .csv');
        return;
      }

      const file = acceptedFiles[0];
      setUploadedFile(file);

      // Auto-upload
      upload(file, {
        onSuccess: () => {
          setUploadedFile(null);
        },
        onError: () => {
          setUploadedFile(null);
        },
      });
    },
    [upload]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploading,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : isDragReject
            ? 'border-red-500 bg-red-50'
            : isUploading
            ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center">
          {isUploading ? (
            <>
              <svg
                className="w-12 h-12 text-blue-500 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <p className="mt-4 text-sm text-gray-600">
                Processando planilha...
              </p>
              {uploadedFile && (
                <p className="mt-1 text-xs text-gray-500">
                  {uploadedFile.name}
                </p>
              )}
            </>
          ) : (
            <>
              <svg
                className={`w-12 h-12 ${
                  isDragActive
                    ? 'text-blue-500'
                    : isDragReject
                    ? 'text-red-500'
                    : 'text-gray-400'
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>

              {isDragActive ? (
                <p className="mt-4 text-sm text-blue-600 font-medium">
                  Solte o arquivo aqui...
                </p>
              ) : isDragReject ? (
                <p className="mt-4 text-sm text-red-600 font-medium">
                  Formato de arquivo não suportado
                </p>
              ) : (
                <>
                  <p className="mt-4 text-sm text-gray-600">
                    <span className="font-semibold text-blue-600">
                      Clique para selecionar
                    </span>{' '}
                    ou arraste o arquivo aqui
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    XLSX, XLS ou CSV (máximo 10MB)
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Informações */}
      <div className="mt-4 p-4 bg-blue-50 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-blue-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Formato da planilha
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>A planilha deve conter uma coluna chamada "CNPJ"</li>
                <li>Um CNPJ por linha</li>
                <li>CNPJs podem estar formatados ou não</li>
                <li>Baixe o template acima para ver um exemplo</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
