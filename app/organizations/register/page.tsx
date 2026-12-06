'use client';

import Link from 'next/link';
import { useState } from 'react';
import Header from '@/app/components/Header';
import { apiRequest } from '@/lib/api-client';

const initialForm = {
  organizationName: '',
  organizationType: '',
  country: '',
  registrationNumber: '',
  headquartersAddress: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  reason: '',
};

export default function OrganizationRegistrationPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const update = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
        registrationId?: string;
        errors?: Array<{ field?: string | number; message?: string }>;
      }>(
        '/api/organizations/register',
        {
          method: 'POST',
          body: JSON.stringify(form),
        },
      );

      if (!result.ok) {
        const validationMessages = result.data?.errors
          ?.map((entry) => entry.message
            ? `${entry.field && entry.field !== 'form' ? `${String(entry.field)}: ` : ''}${entry.message}`
            : undefined)
          .filter((message): message is string => Boolean(message))
          .join(' ');
        throw new Error(validationMessages || result.message || 'Could not submit the registration.');
      }

      setSuccess(result.message || 'Organization registration submitted.');
      setForm(initialForm);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not submit the registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <section className="mx-auto max-w-4xl px-6 py-12 md:px-10">
        <Link href="/" className="text-sm font-bold text-blue-700">← Back to home</Link>
        <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-700">Organization access</p>
          <h1 className="mt-3 text-3xl font-black md:text-4xl">Request AI-PNAS organization access</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            Submit an organization verification request. The request remains pending until reviewed by a Super Admin.
          </p>

          {error && <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
          {success && <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{success}</p>}

          <form onSubmit={submit} className="mt-8 grid gap-5 md:grid-cols-2">
            {[
              ['organizationName', 'Official organization name', 'text'],
              ['organizationType', 'Organization type', 'text'],
              ['country', 'Country of operation', 'text'],
              ['registrationNumber', 'Registration number (optional)', 'text'],
              ['headquartersAddress', 'Headquarters address', 'text'],
              ['contactName', 'Contact person', 'text'],
              ['contactEmail', 'Official contact email', 'email'],
              ['contactPhone', 'Contact phone (optional)', 'tel'],
            ].map(([field, label, type]) => (
              <label key={field} className="text-sm font-bold text-slate-700">
                {label}
                <input
                  type={type}
                  required={!field.includes('optional') && field !== 'registrationNumber' && field !== 'contactPhone'}
                  value={form[field as keyof typeof initialForm]}
                  onChange={(event) => update(field as keyof typeof initialForm, event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                />
              </label>
            ))}

            <label className="text-sm font-bold text-slate-700 md:col-span-2">
              Reason for requesting access
              <textarea
                required
                minLength={20}
                maxLength={2000}
                value={form.reason}
                onChange={(event) => update('reason', event.target.value)}
                className="mt-2 min-h-32 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-blue-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60 md:col-span-2"
            >
              {loading ? 'Submitting...' : 'Submit verification request'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
