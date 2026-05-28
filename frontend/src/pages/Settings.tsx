import { useEffect, useState } from 'react';
import { pricingApi } from '../services/api';
import { ModelPricing } from '../types';

export default function Settings() {
  const [pricing, setPricing] = useState<ModelPricing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPricing();
  }, []);

  const loadPricing = async () => {
    try {
      const response = await pricingApi.getAll();
      setPricing(response.data);
    } catch (error) {
      console.error('Failed to load pricing:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Model Pricing</h2>
        <p className="text-gray-600 mb-4">
          Current pricing configuration for LLM models (per 1,000 tokens)
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Model</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Input Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Output Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Effective From</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pricing.map((model) => (
                <tr key={model.id}>
                  <td className="px-6 py-4 font-medium">{model.modelName}</td>
                  <td className="px-6 py-4">${model.inputTokenPrice.toFixed(6)}</td>
                  <td className="px-6 py-4">${model.outputTokenPrice.toFixed(6)}</td>
                  <td className="px-6 py-4">{new Date(model.effectiveFrom).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card mt-6">
        <h2 className="text-xl font-semibold mb-4">About</h2>
        <dl className="space-y-2">
          <div>
            <dt className="text-sm font-medium text-gray-600">Application</dt>
            <dd className="text-gray-900">LLM Metrics - Performance Analytics</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-600">Version</dt>
            <dd className="text-gray-900">1.0.0 (MVP)</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-600">Description</dt>
            <dd className="text-gray-900">Track and analyze LLM conversation performance metrics</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

// Made with Bob
