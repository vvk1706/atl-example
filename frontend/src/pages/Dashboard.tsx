import { useEffect, useState } from 'react';
import { analyticsApi } from '../services/api';
import { AnalyticsOverview } from '../types';
import { DollarSign, MessageSquare, Clock, Zap } from 'lucide-react';

export default function Dashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOverview();
  }, []);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const response = await analyticsApi.getOverview();
      setOverview(response.data);
    } catch (err) {
      setError('Failed to load analytics overview');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Conversations',
      value: overview?.totalConversations || 0,
      icon: MessageSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Total Cost',
      value: `$${(overview?.totalCost || 0).toFixed(4)}`,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Total Tokens',
      value: (overview?.totalTokens || 0).toLocaleString(),
      icon: Zap,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      name: 'Avg Response Time',
      value: `${Math.round(overview?.averageResponseTime || 0)}ms`,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Overview of your LLM conversation metrics
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="flex items-center">
                <div className={`${stat.bgColor} rounded-lg p-3`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Stats
          </h2>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-gray-600">Total Messages</dt>
              <dd className="font-semibold text-gray-900">
                {overview?.totalMessages || 0}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-600">Avg Tokens per Message</dt>
              <dd className="font-semibold text-gray-900">
                {Math.round(overview?.averageTokensPerMessage || 0)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Getting Started
          </h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• Create a new conversation to start tracking metrics</li>
            <li>• View detailed analytics in the Analytics tab</li>
            <li>• Configure model pricing in Settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
