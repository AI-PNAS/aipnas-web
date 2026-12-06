'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '@/app/components/Header';

interface ChildRecord {
  id: string;
  name: string;
  age: number;
  sex: string;
  nutritionStatus: string | null;
  riskLevel: string | null;
  createdAt: string;
}

function getRiskBadgeClass(riskLevel: string | null): string {
  switch (riskLevel) {
    case 'High':
      return 'bg-red-100 text-red-800';
    case 'Medium':
      return 'bg-amber-100 text-amber-800';
    case 'Low':
      return 'bg-emerald-100 text-emerald-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

export default function ChildrenPage() {
  const [children, setChildren] = useState<ChildRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [canRegisterChild, setCanRegisterChild] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const loadChildren = async () => {
      setLoading(true);
      setError(null);
      try {
        const sessionResponse = await fetch('/api/auth/session', { cache: 'no-store' });
        const sessionData = await sessionResponse.json().catch(() => null);
        if (!active) return;

        if (sessionResponse.status === 401 || (sessionResponse.ok && !sessionData?.user)) {
          setHasAccess(false);
          setChildren([]);
          router.replace('/login');
          return;
        }
        if (!sessionResponse.ok) {
          throw new Error(sessionData?.message || 'Unable to verify your session. Please try again.');
        }

        const roleCanViewChildren = [
          'caregiver',
          'health_professional',
          'community_health_worker',
          'facility_admin',
          'organization_admin',
        ].includes(sessionData.user.role);
        if (!roleCanViewChildren) {
          router.replace('/dashboard');
          return;
        }
        setHasAccess(true);
        setCanRegisterChild(['caregiver', 'health_professional', 'community_health_worker'].includes(sessionData.user.role));

        const response = await fetch('/api/children', { cache: 'no-store' });
        const data = await response.json().catch(() => null);
        if (!active) return;
        if (response.status === 401) {
          setHasAccess(false);
          setChildren([]);
          router.replace('/login');
          return;
        }
        if (!response.ok || !data?.success || !Array.isArray(data.children)) {
          throw new Error(data?.message || 'Unable to load child records. Please try again.');
        }
        setChildren(data.children);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load child records. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadChildren();
    return () => {
      active = false;
    };
  }, [loadAttempt, router]);

  const filteredChildren = children.filter((child) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return [child.name, child.id, child.sex, child.nutritionStatus || '', child.riskLevel || '']
      .join(' ')
      .toLowerCase()
      .includes(term);
  });

  if (loading || (!hasAccess && !error)) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-700">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
          Loading children...
        </div>
      </main>
    );
  }

  if (!hasAccess) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <Header currentPage="children" />
        <div className="mx-auto max-w-3xl px-6 py-10 md:px-10">
          <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-red-800" role="alert">{error}</p>
            <button
              type="button"
              onClick={() => setLoadAttempt((attempt) => attempt + 1)}
              className="mt-4 rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-900"
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Header currentPage="children" />
      <div className="mx-auto max-w-7xl px-6 py-10 md:px-10">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-teal-700">Children</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Child records</h1>
            </div>
            {canRegisterChild && <Link href="/register" className="rounded-full bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-600">
              Register new child
            </Link>}
          </div>

          <div className="mt-6">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search child, risk, or status"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-teal-500"
            />
          </div>

          {error ? (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4" role="alert">
              <p className="text-sm text-red-800">{error}</p>
              <button
                type="button"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                className="mt-3 rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-900"
              >
                Retry
              </button>
            </div>
          ) : filteredChildren.length === 0 ? (
            <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-lg font-medium text-slate-700">No matching children.</p>
              <p className="mt-2 text-sm text-slate-500">
                {search.trim()
                  ? 'Try another search.'
                  : canRegisterChild
                    ? 'Register a child to get started.'
                    : 'No child records are currently available to your account.'}
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead className="bg-slate-50 text-sm text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Child</th>
                      <th className="px-4 py-3 font-semibold">Age</th>
                      <th className="px-4 py-3 font-semibold">Sex</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Risk</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredChildren.map((child) => (
                      <tr key={child.id} className="border-t border-slate-200 bg-white">
                        <td className="px-4 py-4 font-medium text-slate-900">{child.name}</td>
                        <td className="px-4 py-4 text-slate-600">{child.age} months</td>
                        <td className="px-4 py-4 text-slate-600">{child.sex === 'M' ? 'Male' : 'Female'}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                            {child.nutritionStatus || 'Pending'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getRiskBadgeClass(child.riskLevel)}`}>
                            {child.riskLevel || 'N/A'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <Link href={`/child/${child.id}`} className="font-semibold text-teal-700 hover:text-teal-600">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
