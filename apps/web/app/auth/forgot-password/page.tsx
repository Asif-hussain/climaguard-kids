'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Cloud, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <Cloud className="w-10 h-10 text-blue-600" />
          <h1 className="text-2xl font-bold text-blue-600">ClimateGuard Kids</h1>
        </Link>

        <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">Reset password</h2>
        <p className="text-gray-600 text-center mb-8">
          {submitted ? 'Check your email for a reset link' : 'Enter your email to receive a reset link'}
        </p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
            >
              Send Reset Link
            </button>
          </form>
        ) : (
          <div className="text-center text-green-700 bg-green-50 rounded-lg p-4">
            ✓ Reset link sent to {email}
          </div>
        )}

        <p className="text-center text-gray-600 mt-6">
          <Link href="/auth/login" className="text-blue-600 font-semibold hover:text-blue-700">
            ← Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
