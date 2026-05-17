'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Cloud, AlertCircle, MapPin, Activity, Bell, LogOut, RefreshCw, Plus, Thermometer, Wind, Droplet } from 'lucide-react';
import { api, Location, Risk, Alert, RiskResponse } from '@/lib/api';

const severityColors: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  moderate: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const severityBg: Record<string, string> = {
  low: 'bg-green-500',
  moderate: 'bg-yellow-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500',
};

export default function Dashboard() {
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [riskData, setRiskData] = useState<RiskResponse | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!api.isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    loadInitialData();
  }, [router]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [locs, alertsList] = await Promise.all([api.getLocations(), api.getAlerts()]);
      setLocations(locs);
      setAlerts(alertsList);
      if (locs.length > 0) {
        setSelectedLocation(locs[0]);
        await loadRisks(locs[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadRisks = async (locationId: string) => {
    try {
      setRefreshing(true);
      const data = await api.getRisks(locationId);
      setRiskData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load risks');
    } finally {
      setRefreshing(false);
    }
  };

  const handleLocationChange = (loc: Location) => {
    setSelectedLocation(loc);
    loadRisks(loc.id);
  };

  const handleLogout = () => {
    api.logout();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const user = api.getCurrentUser();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Cloud className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-blue-600">ClimateGuard Kids</h1>
          </Link>
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-blue-600 font-semibold">Dashboard</Link>
            <Link href="/locations" className="text-gray-700 hover:text-blue-600">Locations</Link>
            <Link href="/alerts" className="text-gray-700 hover:text-blue-600">Alerts</Link>
            <Link href="/guidance" className="text-gray-700 hover:text-blue-600">Guidance</Link>
            <button onClick={handleLogout} className="flex items-center gap-1 text-gray-600 hover:text-red-600 text-sm">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-2">Welcome back{user ? `, ${user.firstName}` : ''}!</h2>
            <p className="text-gray-600">Real-time climate and health monitoring</p>
          </div>
          {selectedLocation && (
            <button
              onClick={() => loadRisks(selectedLocation.id)}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {locations.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No locations yet</h3>
            <p className="text-gray-600 mb-6">Add your first location to start monitoring climate risks</p>
            <Link
              href="/locations"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-5 h-5" />
              Add Location
            </Link>
          </div>
        ) : (
          <>
            {/* Location selector */}
            <div className="mb-6 flex gap-2 flex-wrap">
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => handleLocationChange(loc)}
                  className={`px-4 py-2 rounded-lg border ${
                    selectedLocation?.id === loc.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                  }`}
                >
                  {loc.name} ({loc.city})
                </button>
              ))}
            </div>

            {/* Weather & AQ stats */}
            {riskData && (
              <div className="grid md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-lg shadow p-5">
                  <div className="flex items-center justify-between mb-2">
                    <Thermometer className="w-7 h-7 text-orange-500" />
                    <span className="text-2xl font-bold text-gray-900">{riskData.weather.temperature}°C</span>
                  </div>
                  <p className="text-sm text-gray-600">Temperature</p>
                </div>
                <div className="bg-white rounded-lg shadow p-5">
                  <div className="flex items-center justify-between mb-2">
                    <Droplet className="w-7 h-7 text-blue-500" />
                    <span className="text-2xl font-bold text-gray-900">{riskData.weather.humidity}%</span>
                  </div>
                  <p className="text-sm text-gray-600">Humidity</p>
                </div>
                <div className="bg-white rounded-lg shadow p-5">
                  <div className="flex items-center justify-between mb-2">
                    <Wind className="w-7 h-7 text-gray-500" />
                    <span className="text-2xl font-bold text-gray-900">{riskData.weather.windSpeed}</span>
                  </div>
                  <p className="text-sm text-gray-600">Wind (m/s)</p>
                </div>
                <div className="bg-white rounded-lg shadow p-5">
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="w-7 h-7 text-red-500" />
                    <span className="text-2xl font-bold text-gray-900">{riskData.airQuality.aqi}</span>
                  </div>
                  <p className="text-sm text-gray-600">AQI</p>
                </div>
              </div>
            )}

            {/* Data source note */}
            {riskData && (riskData.weather.description.includes('Mock') || riskData.airQuality.source.includes('Mock')) && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-lg mb-6 text-sm">
                ⚠️ Using mock data. Set <code className="font-mono bg-yellow-100 px-1">OPENWEATHER_API_KEY</code> in <code className="font-mono bg-yellow-100 px-1">apps/api/.env</code> for real weather data.
              </div>
            )}

            {/* Risks */}
            {riskData && riskData.risks.length > 0 && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Active Risks</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  {riskData.risks.map((risk) => (
                    <div key={risk.type} className="bg-white rounded-lg shadow p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold capitalize">{risk.type}</h4>
                        <span className={`px-3 py-1 rounded text-sm font-medium ${severityColors[risk.severity]}`}>
                          {risk.severity}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                        <div className={`h-2 rounded-full ${severityBg[risk.severity]}`} style={{ width: `${risk.score}%` }}></div>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1 mb-3">
                        <p>Score: <strong>{risk.score}/100</strong></p>
                        <p>Affects: <strong>{risk.ageGroupsAffected.join(', ') || 'general'}</strong></p>
                      </div>
                      <p className="text-sm text-gray-700 border-t pt-3">{risk.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Alerts */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Recent Alerts</h3>
                <Link href="/alerts" className="text-blue-600 hover:text-blue-800">View All →</Link>
              </div>
              {alerts.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                  No alerts yet. Alerts are generated based on risk levels.
                </div>
              ) : (
                <div className="space-y-4">
                  {alerts.slice(0, 3).map((alert) => (
                    <div key={alert.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
                      <div className="flex items-start gap-4">
                        <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">{alert.title}</h4>
                          <p className="text-gray-600 mb-3">{alert.message}</p>
                          <span className={`px-3 py-1 rounded text-sm ${severityColors[alert.severity]}`}>
                            {alert.severity}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
