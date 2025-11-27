import React from 'react';
import { useDropzone } from 'react-dropzone';
import { useCNPJQuery } from '../../hooks/useCNPJQuery';

export function UploadSpreadsheet() {
  const { upload, isUploading } = useCNPJQuery();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    disabled: isUploading,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        upload(acceptedFiles[0]);
      }
    },
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
        isDragActive
          ? 'border-blue-600 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400 bg-gray-50'
      } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input {...getInputProps()} />

      {isUploading ? (
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-12 w-12 text-blue-600"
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
          <p className="mt-4 text-sm font-medium text-gray-700">
            Processando planilha...
          </p>
        </div>
      ) : (
        <>
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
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
          <p className="mt-4 text-base font-medium text-gray-700">
            {isDragActive
              ? 'Solte o arquivo aqui'
              : 'Arraste e solte a planilha aqui'}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            ou clique para selecionar um arquivo
          </p>
          <p className="mt-4 text-xs text-gray-400">
            Formatos suportados: .xlsx, .xls (máximo 1000 CNPJs)
          </p>
        </>
      )}
    </div>
  );
}
