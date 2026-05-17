'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Cloud, AlertTriangle, Heart, Zap, Wind, Shield, Users } from 'lucide-react';
import { api } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (api.isAuthenticated()) {
      router.push('/dashboard');
    } else {
      setChecking(false);
    }
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-blue-600">ClimateGuard Kids</h1>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/login" className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg">
              Sign In
            </Link>
            <Link href="/auth/register" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            Climate & Health Awareness for Children
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Hyperlocal climate-health early warning, risk prediction, and guidance for families,
            schools, and community health workers.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/auth/register"
              className="px-8 py-3 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              href="/auth/login"
              className="px-8 py-3 bg-white text-blue-600 text-lg font-semibold rounded-lg border-2 border-blue-600 hover:bg-blue-50 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <Feature icon={AlertTriangle} color="text-red-600" title="Risk Monitoring" desc="Real-time monitoring of heat stress, dengue, air quality, dehydration, and cold wave risks." />
          <Feature icon={Heart} color="text-pink-600" title="Health Guidance" desc="Age-specific health recommendations for infants, children, adults, and elderly." />
          <Feature icon={Zap} color="text-yellow-600" title="Smart Alerts" desc="Instant notifications when dangerous conditions approach your locations." />
          <Feature icon={Wind} color="text-cyan-600" title="Real Weather Data" desc="Live weather and air quality from OpenWeatherMap and OpenAQ APIs." />
          <Feature icon={Shield} color="text-green-600" title="Multi-Location" desc="Monitor multiple locations - home, school, workplace, family members." />
          <Feature icon={Users} color="text-indigo-600" title="Community Focus" desc="Built for vulnerable communities and community health workers." />
        </div>
      </div>

      <footer className="bg-gray-900 text-white text-center py-8 mt-16">
        <p>ClimateGuard Kids - Open Source Climate & Health Platform</p>
      </footer>
    </div>
  );
}

function Feature({ icon: Icon, color, title, desc }: { icon: any; color: string; title: string; desc: string }) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
      <Icon className={`w-12 h-12 ${color} mb-4`} />
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{desc}</p>
    </div>
  );
}
