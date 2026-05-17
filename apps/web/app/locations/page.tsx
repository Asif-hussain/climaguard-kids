'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Cloud, MapPin, Plus, Trash2, X } from 'lucide-react';
import { api, Location } from '@/lib/api';

const presets = [
  { name: 'New Delhi', city: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.209, climateZone: 'Subtropical' },
  { name: 'Mumbai', city: 'Mumbai', country: 'India', latitude: 19.0761, longitude: 72.8775, climateZone: 'Tropical' },
  { name: 'Karachi', city: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011, climateZone: 'Arid' },
  { name: 'Dhaka', city: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125, climateZone: 'Tropical' },
];

export default function LocationsPage() {
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', city: '', country: '', latitude: '', longitude: '', climateZone: 'Temperate' });

  useEffect(() => {
    if (!api.isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    loadLocations();
  }, [router]);

  const loadLocations = async () => {
    try {
      setLoading(true);
      const data = await api.getLocations();
      setLocations(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.createLocation({
        name: form.name,
        city: form.city,
        country: form.country,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        climateZone: form.climateZone,
      });
      setForm({ name: '', city: '', country: '', latitude: '', longitude: '', climateZone: 'Temperate' });
      setShowForm(false);
      await loadLocations();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this location?')) return;
    try {
      await api.deleteLocation(id);
      setLocations(locations.filter((l) => l.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const useChip = (preset: typeof presets[0]) => {
    setForm({
      name: preset.name,
      city: preset.city,
      country: preset.country,
      latitude: String(preset.latitude),
      longitude: String(preset.longitude),
      climateZone: preset.climateZone,
    });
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
            <Link href="/locations" className="text-blue-600 font-semibold">Locations</Link>
            <Link href="/alerts" className="text-gray-700 hover:text-blue-600">Alerts</Link>
            <Link href="/guidance" className="text-gray-700 hover:text-blue-600">Guidance</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-2">Locations</h2>
            <p className="text-gray-600">Manage monitoring locations</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            {showForm ? 'Cancel' : 'Add Location'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4">{error}</div>
        )}

        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h3 className="text-xl font-bold mb-4">Add New Location</h3>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Quick add:</p>
              <div className="flex gap-2 flex-wrap">
                {presets.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => useChip(p)}
                    className="px-3 py-1 bg-gray-100 hover:bg-blue-100 rounded text-sm"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
              <input required placeholder="Name (e.g. Home)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg" />
              <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 border rounded-lg" />
              <input required placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="px-3 py-2 border rounded-lg" />
              <input value={form.climateZone} onChange={(e) => setForm({ ...form, climateZone: e.target.value })} className="px-3 py-2 border rounded-lg" placeholder="Climate Zone" />
              <input required type="number" step="any" placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="px-3 py-2 border rounded-lg" />
              <input required type="number" step="any" placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="px-3 py-2 border rounded-lg" />
              <button type="submit" disabled={submitting} className="md:col-span-2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {submitting ? 'Saving...' : 'Save Location'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : locations.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No locations yet. Add your first location above.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {locations.map((location) => (
              <div key={location.id} className="bg-white rounded-lg shadow p-6 relative">
                <button
                  onClick={() => handleDelete(location.id)}
                  className="absolute top-3 right-3 text-gray-400 hover:text-red-600"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-start gap-4">
                  <MapPin className="w-8 h-8 text-blue-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{location.name}</h3>
                    <p className="text-gray-600 mb-3">{location.city}, {location.country}</p>
                    <div className="text-sm text-gray-500 space-y-1">
                      <p>Climate: <strong>{location.climateZone}</strong></p>
                      <p>Coords: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</p>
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
