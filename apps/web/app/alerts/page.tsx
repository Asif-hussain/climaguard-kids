'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Cloud, AlertCircle, Check, Trash2 } from 'lucide-react';
import { api, Alert } from '@/lib/api';

const severityColors: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  moderate: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const severityBorder: Record<string, string> = {
  low: 'border-green-500',
  moderate: 'border-yellow-500',
  high: 'border-orange-500',
  critical: 'border-red-500',
};

export default function AlertsPage() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!api.isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    loadAlerts();
  }, [router]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await api.getAlerts();
      setAlerts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.markAlertRead(id);
      setAlerts(alerts.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this alert?')) return;
    try {
      await api.deleteAlert(id);
      setAlerts(alerts.filter((a) => a.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Cloud className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-blue-600">ClimateGuard Kids</h1>
          </Link>
          <div className="flex gap-6">
            <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">Dashboard</Link>
            <Link href="/locations" className="text-gray-700 hover:text-blue-600">Locations</Link>
            <Link href="/alerts" className="text-blue-600 font-semibold">Alerts</Link>
            <Link href="/guidance" className="text-gray-700 hover:text-blue-600">Guidance</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Alerts</h2>
          <p className="text-gray-600">All climate and health alerts</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4">{error}</div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">No alerts yet</p>
            <p className="text-gray-500 text-sm">Alerts will appear here when high-risk conditions are detected for your locations.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`bg-white rounded-lg shadow p-6 border-l-4 ${severityBorder[alert.severity]} ${alert.isRead ? 'opacity-70' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <AlertCircle className={`w-6 h-6 flex-shrink-0 mt-1 ${alert.severity === 'high' || alert.severity === 'critical' ? 'text-red-600' : 'text-orange-600'}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{alert.title}</h4>
                      <span className="text-sm text-gray-500">{new Date(alert.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-600 mb-3">{alert.message}</p>
                    {alert.location && (
                      <p className="text-sm text-gray-500 mb-2">📍 {alert.location.name} ({alert.location.city})</p>
                    )}
                    <div className="flex gap-2 items-center">
                      <span className={`px-3 py-1 rounded text-sm font-medium ${severityColors[alert.severity]}`}>
                        {alert.severity}
                      </span>
                      <span className="px-3 py-1 rounded text-sm bg-gray-100 text-gray-700">
                        {alert.riskType}
                      </span>
                      <div className="flex-1"></div>
                      {!alert.isRead && (
                        <button onClick={() => handleMarkRead(alert.id)} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800">
                          <Check className="w-4 h-4" /> Mark read
                        </button>
                      )}
                      <button onClick={() => handleDelete(alert.id)} className="text-sm text-gray-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
