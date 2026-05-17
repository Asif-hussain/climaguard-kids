'use client';

import Link from 'next/link';
import { Cloud, Heart, Sun, Droplet, Wind, Shield } from 'lucide-react';

const guidanceItems = [
  { icon: Sun, title: 'Heat Protection', description: 'Stay hydrated, wear light clothing, avoid peak sun hours (11am-4pm). Children should drink water every 15-20 minutes during outdoor activities.', priority: 'high' },
  { icon: Wind, title: 'Air Quality', description: 'Wear N95 masks when AQI exceeds 150. Keep windows closed and use air purifiers indoors during pollution episodes.', priority: 'high' },
  { icon: Droplet, title: 'Dengue Prevention', description: 'Empty stagnant water around homes weekly. Use mosquito repellents containing DEET for children over 2 months old.', priority: 'medium' },
  { icon: Shield, title: 'Cold Wave Safety', description: 'Layer clothing, keep extremities covered. Watch infants for hypothermia signs: cold skin, lethargy, weak cry.', priority: 'medium' },
  { icon: Heart, title: 'Hydration Tips', description: 'Children 4-8 years need 5 cups of water daily. Increase during heat waves. Watch for signs: dark urine, dry lips, fatigue.', priority: 'low' },
];

const priorityColors: Record<string, string> = {
  high: 'border-red-500 bg-red-50',
  medium: 'border-yellow-500 bg-yellow-50',
  low: 'border-green-500 bg-green-50',
};

export default function GuidancePage() {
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
            <Link href="/alerts" className="text-gray-700 hover:text-blue-600">Alerts</Link>
            <Link href="/guidance" className="text-blue-600 font-semibold">Guidance</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Health Guidance</h2>
          <p className="text-gray-600">Age-specific safety tips for climate-related health risks</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {guidanceItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`rounded-lg shadow p-6 border-l-4 ${priorityColors[item.priority]}`}
              >
                <div className="flex items-start gap-4">
                  <Icon className="w-10 h-10 text-blue-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-700">{item.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
