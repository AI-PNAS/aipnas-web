'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import RegistrationForm from '@/app/components/RegistrationForm';
import AnalysisResult from '@/app/components/AnalysisResult';
import { RegisterChildInput } from '@/lib/validation';
import { NutritionAnalysisResult } from '@/lib/types';
import { apiRequest } from '@/lib/api-client';

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<NutritionAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        const session = await response.json();
        if (!active) return;
        if (!response.ok || !session.user) {
          router.replace('/login');
          return;
        }
        if (!['caregiver', 'health_professional', 'community_health_worker'].includes(session.user.role)) {
          router.replace('/dashboard');
          return;
        }
        setHasAccess(true);
      })
      .catch(() => {
        if (active) router.replace('/login');
      });

    return () => { active = false; };
  }, [router]);

  const handleSubmit = async (data: RegisterChildInput) => {
    setIsLoading(true);
    setError(null);
    setSavedMessage(null);

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
        errors?: Array<{ message?: string }>;
        analysis?: NutritionAnalysisResult | null;
      }>('/api/register-child', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!result.ok) {
        if (result.status === 401) {
          router.replace('/login');
          return;
        }
        throw new Error(result.message);
      }

      if (result.data?.analysis) {
        setResult(result.data.analysis);
      } else {
        setSavedMessage('Child profile saved. Add anthropometric measurements when available to calculate WHO Z-scores.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    router.push('/dashboard');
  };

  if (!hasAccess) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-700">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          Verifying access...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header currentPage="register" />

      <div className="max-w-7xl mx-auto px-4 py-12">
        {!result ? (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Register Child</h1>
              <p className="text-gray-600">
                Complete a simple nutrition-only screening assessment with WHO-aligned calculations and clear missing-data warnings.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                <p className="font-semibold">Error</p>
                <p>{error}</p>
              </div>
            )}
            {savedMessage && (
              <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                {savedMessage}
              </div>
            )}

            <RegistrationForm onSubmit={handleSubmit} isLoading={isLoading} />

            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-bold text-blue-900 mb-2">About the Assessment</h3>
              <ul className="text-blue-800 text-sm space-y-1">
                <li>
                  • <strong>Measured data:</strong> weight, length/height, MUAC, and bilateral pitting oedema
                </li>
                <li>
                  • <strong>Calculated results:</strong> BMI, MUAC screening, growth indicators, and nutrition classification
                </li>
                <li>• <strong>Clinical safety:</strong> urgent oedema and abnormal findings require professional review</li>
                <li>• Results are clinical decision support and require clinician confirmation</li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <div className="mb-8">
              <button
                onClick={handleBackToDashboard}
                className="text-blue-600 hover:text-blue-800 font-semibold mb-4"
              >
                ← Back to Dashboard
              </button>
            </div>

            <AnalysisResult result={result} />

            <div className="mt-8 text-center">
              <button
                onClick={() => {
                  setResult(null);
                }}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
              >
                Register Another Child
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
