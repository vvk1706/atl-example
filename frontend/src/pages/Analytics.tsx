import { useEffect, useState } from 'react';
import { analyticsApi } from '../services/api';
import { ModelAnalytics } from '../types';

export default function Analytics() {
  const [models, setModels] = useState<ModelAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await analyticsApi.getModels();
      setModels(response.data.models);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Analytics</h1>
      
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Model Performance</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Model</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Messages</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tokens</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {models.map((model) => (
                <tr key={model.name}>
                  <td className="px-6 py-4 font-medium">{model.name}</td>
                  <td className="px-6 py-4">{model.messageCount}</td>
                  <td className="px-6 py-4">{model.totalTokens.toLocaleString()}</td>
                  <td className="px-6 py-4">${model.totalCost.toFixed(4)}</td>
                  <td className="px-6 py-4">{Math.round(model.averageResponseTime)}ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
