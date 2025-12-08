'use client';

import { useAuth } from '@/contexts/AuthContext';
import { AnalyzeDocumentResponse, apiClient } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AnalyzePage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<'Factura' | 'Información'>('Factura');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalyzeDocumentResponse | null>(null);

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Por favor selecciona un archivo');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await apiClient.analyzeDocument({
        file,
        documentType,
      });
      setResult(response);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al analizar el documento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Analizar Documento</h1>

    <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg px-8 pt-6 pb-8 mb-4 text-gray-900">
            <div className="mb-4">
           <label className="block text-black text-sm font-semibold mb-2" htmlFor="file">
              Archivo
            </label>
            <input
              type="file"
              id="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-800 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>

          <div className="mb-6">
            <label className="block text-black text-sm font-bold mb-2" htmlFor="documentType">
              Tipo de Documento
            </label>
            <select
              id="documentType"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value as 'Factura' | 'Información')}
              className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
            >
              <option value="Factura">Factura</option>
              <option value="Información">Información</option>
            </select>
          </div>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-800">{error}</div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={loading || !file}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Analizando...' : 'Analizar Documento'}
            </button>
          </div>
        </form>

        {result && (
          <div className="bg-white shadow-md rounded-lg px-8 pt-6 pb-8 mt-4">
            <h2 className="text-2xl font-bold text-black mb-4">Resultado del Análisis</h2>
            
            <div className="space-y-4">
               <div className="text-gray-900">
                <span className="font-bold text-black">Tipo de Documento:</span>
                <span className="ml-1">{result.documentType}</span>
              </div>
              
              {result.invoice && (
                <div className="border-t pt-4">
                  <h3 className="text-xl font-bold text-black mb-2">Datos de Factura</h3>
              <div className="grid grid-cols-2 gap-4">
                    {result.invoice.clientName && (
                      <div>
                        <span className="font-semibold text-black">Cliente:</span>
                        <span className="ml-1 text-gray-900">{result.invoice.clientName}</span>
                      </div>
                    )}
                    {result.invoice.supplierName && (
                      <div>
                        <span className="font-semibold text-black">Proveedor:</span>
                        <span className="ml-1 text-gray-900">{result.invoice.supplierName}</span>
                      </div>
                    )}
                    {result.invoice.invoiceNumber && (
                      <div>
                        <span className="font-semibold text-black">Número de Factura:</span>
                        <span className="ml-1 text-gray-900">{result.invoice.invoiceNumber}</span>
                      </div>
                    )}
                    {result.invoice.invoiceDate && (
                     <div>
                        <span className="font-semibold text-black">Fecha:</span>
                        <span className="ml-1 text-gray-900">
                          {new Date(result.invoice.invoiceDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {result.invoice.totalAmount && (
                    <div>
                        <span className="font-semibold text-black">Total:</span>
                        <span className="ml-1 text-gray-900">
                          ${result.invoice.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {result.invoice.items && result.invoice.items.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-semibold text-black mb-2">Items:</h4>
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cantidad</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio Unitario</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {result.invoice.items.map((item, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{item.description}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.unitPrice.toFixed(2)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.total.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {result.information && (
                <div className="border-t pt-4">
                  <h3 className="text-xl font-bold mb-2">Información</h3>
                  {result.information.description && (
                    <div>
                      <span className="font-semibold text-black">Descripción:</span>
                      <p className="mt-1 text-gray-900">{result.information.description}</p>
                    </div>
                  )}
                  {result.information.summary && (
                    <div>
                      <span className="font-semibold text-black">Resumen:</span>
                      <p className="mt-1 text-gray-900">{result.information.summary}</p>
                    </div>
                  )}
                  {result.information.sentiment && (
                    <div>
                      <span className="font-semibold text-black">Sentimiento:</span>
                      <span className="ml-1 text-gray-900">{result.information.sentiment}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t pt-4">
                <a
                  href={result.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800"
                >
                  Ver archivo original
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


