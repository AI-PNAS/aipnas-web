'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '@/app/components/Header';

interface SessionUser {
  id: string;
  fullName: string;
  username?: string;
  email?: string | null;
  role: 'caregiver' | 'health_professional' | 'facility_admin' | 'organization_admin' | 'super_admin' | 'ngo_officer' | 'researcher' | 'platform_auditor' | 'community_health_worker';
}

interface ChildRecord {
  id: string;
  name: string;
  age: number;
  sex: string;
  nutritionStatus: string | null;
  riskLevel: string | null;
  createdAt: string;
}

function PublicDashboardPreview() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-12 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-teal-800">AI-PNAS · Detect Early. Save Lives.</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Your child nutrition workspace</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
          Sign in to view the dashboard, access authorized child records, and continue screening activities.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/login" className="rounded-lg bg-teal-800 px-5 py-3 text-sm font-bold text-white hover:bg-teal-900">Sign in</Link>
          <Link href="/login?mode=register" className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100">Create account</Link>
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [children, setChildren] = useState<ChildRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const sessionResponse = await fetch('/api/auth/session', { cache: 'no-store' });
        const sessionData = await sessionResponse.json();

        if (!sessionData.user) return;

        setUser(sessionData.user);

        const childrenResponse = await fetch('/api/children', { cache: 'no-store' });
        const childrenData = await childrenResponse.json();

        if (!childrenResponse.ok || !childrenData.success) {
          throw new Error(childrenData.message || 'We could not load child records.');
        }
        setChildren(childrenData.children || []);
      } catch {
        setError('We could not load child records. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  const handleSignOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-700">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
          Loading dashboard...
        </div>
      </main>
    );
  }

  if (!user) {
    return <PublicDashboardPreview />;
  }

  const canViewChildren = [
    'caregiver',
    'health_professional',
    'community_health_worker',
    'facility_admin',
    'organization_admin',
  ].includes(user.role);
  const canScreenChild = [
    'caregiver',
    'health_professional',
    'community_health_worker',
  ].includes(user.role);

  const roleLabels: Record<SessionUser['role'], string> = {
    caregiver: 'Caregiver portal',
    health_professional: 'Health professional portal',
    facility_admin: 'Facility administrator portal',
    organization_admin: 'Organization administrator portal',
    super_admin: 'Super Admin portal',
    ngo_officer: 'NGO officer portal',
    researcher: 'Research analytics portal',
    platform_auditor: 'Platform auditor portal',
    community_health_worker: 'Community health worker portal',
  };

  const filteredChildren = children.filter((child) => {
    const matchesQuery = `${child.name} ${child.id} ${child.nutritionStatus || ''}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesRisk = riskFilter === 'All' || child.riskLevel === riskFilter;
    return matchesQuery && matchesRisk;
  });

  const assessedCount = children.filter((child) => child.nutritionStatus).length;
  const followUpCount = children.filter((child) => child.riskLevel === 'Medium' || child.riskLevel === 'High').length;
  const pendingCount = children.length - assessedCount;
  const summaryCards = [
    { label: user.role === 'caregiver' ? 'My children' : 'Authorized children', value: children.length },
    { label: 'Screened children', value: assessedCount },
    { label: 'Needs follow-up', value: followUpCount },
    { label: 'Awaiting screening', value: pendingCount },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Header currentPage="dashboard" />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 md:px-10">
        <header className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-teal-700">
                {roleLabels[user.role]}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome, {user.fullName}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-100 text-lg font-semibold text-teal-700">
                {user.fullName.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold">{user.fullName}</p>
                <p className="text-sm text-slate-500">{user.username || user.email}</p>
              </div>
              <button type="button" onClick={handleSignOut} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                Sign out
              </button>
            </div>
          </div>
        </header>

        {canScreenChild && (
          <section className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">Screening workflow</p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">Ready to screen a child?</h2>
              <p className="mt-1 text-sm text-slate-600">Register a child profile and begin a nutrition screening.</p>
            </div>
            <Link href="/register" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-900">
              Screen a Child
            </Link>
          </section>
        )}

        {canViewChildren && <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div key={card.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{card.value}</p>
            </div>
          ))}
        </section>}

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => window.location.reload()} className="font-semibold underline underline-offset-4">Try again</button>
          </div>
        )}

        {canViewChildren && <section className="grid gap-8">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-teal-700">Children</p>
                <h2 className="mt-2 text-2xl font-semibold">{user.role === 'caregiver' ? 'My children' : 'Authorized children'}</h2>
              </div>
              {canScreenChild && <Link href="/register" className="rounded-full bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-600">
                {user.role === 'caregiver' ? 'Add child' : 'Screen a child'}
              </Link>}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_180px]">
              <label className="sr-only" htmlFor="child-search">Search child records</label>
              <input id="child-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by child name or ID" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100" />
              <label className="sr-only" htmlFor="risk-filter">Filter by risk</label>
              <select id="risk-filter" value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100">
                <option>All</option><option>Low</option><option>Medium</option><option>High</option>
              </select>
            </div>

            {children.length === 0 ? (
              <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <p className="text-lg font-medium text-slate-700">No children registered yet.</p>
                <p className="mt-2 text-sm text-slate-500">Authorized child records will appear here.</p>
                {canScreenChild && <Link href="/register" className="mt-5 inline-flex rounded-full bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-600">
                  Screen a Child
                </Link>}
              </div>
            ) : filteredChildren.length === 0 ? (
              <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">No children match the current search or risk filter.</div>
            ) : (
              <div className="mt-6 space-y-3">
                {filteredChildren.map((child) => (
                  <div key={child.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{child.name}</p>
                      <p className="text-sm text-slate-500">{child.age} months · {child.sex === 'M' ? 'Male' : 'Female'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">{child.nutritionStatus || 'Pending'}</span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{child.riskLevel || 'N/A'}</span>
                      <Link href={`/child/${child.id}`} className="text-sm font-semibold text-teal-700 hover:text-teal-600">
                        View details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>
        }
      </div>
    </main>
  );
}
