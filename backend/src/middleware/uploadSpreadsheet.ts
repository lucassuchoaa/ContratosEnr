import multer from 'multer';

/**
 * Middleware para upload de planilhas (XLSX, CSV)
 */
export const uploadSpreadsheetMiddleware = multer({
  storage: multer.memoryStorage(), // Usar memória para processar diretamente
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // XLSX
      'application/vnd.ms-excel', // XLS
      'text/csv', // CSV
      'application/csv',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          'Tipo de arquivo não suportado. Use XLSX ou CSV'
        )
      );
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});
