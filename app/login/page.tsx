'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { apiRequest } from '@/lib/api-client';

type AuthMode = 'login' | 'register';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(() => searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [temporaryCredentials, setTemporaryCredentials] = useState<{ username: string; password: string } | null>(null);
  const [pendingUsername, setPendingUsername] = useState<string | null>(null);
  const [pendingCurrentPassword, setPendingCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    email: '',
    country: '',
    preferredLanguage: 'en',
  });

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);

    const params = new URLSearchParams(searchParams.toString());
    params.set('mode', nextMode);
    router.replace(`/login?${params.toString()}`);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
        mustChangePassword?: boolean;
        username?: string;
      }>(
        '/api/auth/login',
        {
        method: 'POST',
        body: JSON.stringify(loginForm),
        },
      );
      if (!result.ok) {
        throw new Error(result.message);
      }

      if (result.data?.mustChangePassword) {
        setPendingUsername(result.data.username || loginForm.username);
        setPendingCurrentPassword(loginForm.password);
        setSuccess('For your security, choose a new password before continuing.');
        return;
      }

      setTemporaryCredentials(null);
      setSuccess('Signed in successfully. Redirecting...');
      setTimeout(() => router.push('/dashboard'), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    setIsLoading(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
      temporaryPassword?: string;
      user?: { username: string };
        errors?: Array<{ message?: string }>;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: registerForm.fullName,
          email: registerForm.email,
          country: registerForm.country,
          preferredLanguage: registerForm.preferredLanguage,
        }),
      });
      if (!result.ok) {
        const validationMessages = Array.isArray(result.data?.errors)
          ? result.data.errors
              .map((entry: { message?: unknown }) => entry.message)
              .filter((message: unknown): message is string => typeof message === 'string')
              .join(' ')
          : '';

        throw new Error(validationMessages || result.message || 'Failed to create account');
      }

      if (!result.data?.user?.username || !result.data.temporaryPassword) {
        throw new Error('The account was created, but the temporary credentials were not returned. Contact support before signing in.');
      }

      const credentials = {
        username: result.data.user.username,
        password: result.data.temporaryPassword,
      };
      setTemporaryCredentials(credentials);
      setLoginForm(credentials);
      setMode('login');
      setSuccess('Account created. Save these credentials; you will replace the temporary password at first sign-in.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await apiRequest<{ success: boolean; message?: string }>(
        '/api/auth/change-password',
        {
          method: 'POST',
          body: JSON.stringify({
            username: pendingUsername,
            currentPassword: pendingCurrentPassword,
            newPassword,
          }),
        },
      );

      if (!result.ok) {
        throw new Error(result.message);
      }

      setTemporaryCredentials(null);
      setSuccess('Password updated. Redirecting...');
      setTimeout(() => router.push('/dashboard'), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.14),transparent_32%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-8 md:px-10">
        <div className="grid gap-8 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl md:grid-cols-[1fr_1fr] md:p-8">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="mx-auto max-w-[460px]">
              <Image src="/logo/ai-pnas-logo.png" alt="AI PNAS logo" width={1254} height={1254} className="h-auto w-full max-w-[440px]" priority />
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-white">Welcome to AI-PNAS</h1>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              Clean and secure access for parents, health professionals, and organizations.
            </p>
            <div className="mt-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm text-cyan-100">
              New user? Create account. Existing user? Sign in.
            </div>
            <Link href="/" className="mt-4 inline-flex text-sm font-semibold text-cyan-300 hover:text-cyan-200">
              Back to Home
            </Link>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="mb-5 inline-flex rounded-full border border-white/15 bg-white/5 p-1 text-sm">
              <button type="button" onClick={() => switchMode('login')} className={`rounded-full px-4 py-2 font-semibold transition ${mode === 'login' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}>
                Sign In
              </button>
              <button type="button" onClick={() => switchMode('register')} className={`rounded-full px-4 py-2 font-semibold transition ${mode === 'register' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}>
                Create Account
              </button>
            </div>

            {error && <p className="mb-4 rounded-xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</p>}
            {success && <p className="mb-4 rounded-xl border border-emerald-300/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">{success}</p>}

            {temporaryCredentials && (
              <div className="mb-5 rounded-xl border border-amber-300/30 bg-amber-400/10 p-4 text-sm text-amber-100" role="status">
                <p className="font-semibold">Save your temporary sign-in details now</p>
                <p className="mt-2">Username: <code className="select-all">{temporaryCredentials.username}</code></p>
                <p className="mt-1">Temporary password: <code className="select-all">{temporaryCredentials.password}</code></p>
              </div>
            )}

            {pendingUsername ? (
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <p className="text-sm leading-6 text-slate-300">Create a new password to activate your account. Use at least 12 characters.</p>
                <label className="block text-sm font-medium text-slate-200">
                  New password
                  <input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30" />
                </label>
                <label className="block text-sm font-medium text-slate-200">
                  Confirm new password
                  <input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30" />
                </label>
                <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-400">
                  {isLoading ? 'Updating password...' : 'Set new password'}
                </button>
              </form>
            ) : mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <label className="block text-sm font-medium text-slate-200">
                  Username or email
                  <input type="text" required autoComplete="username" value={loginForm.username} onChange={(event) => setLoginForm((prev) => ({ ...prev, username: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30" placeholder="Your AI-PNAS username" />
                </label>

                <label className="block text-sm font-medium text-slate-200">
                  Password
                  <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 focus-within:border-cyan-300 focus-within:ring-2 focus-within:ring-cyan-300/30">
                    <input type={showPassword ? 'text' : 'password'} required value={loginForm.password} onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))} className="w-full bg-transparent text-white outline-none placeholder:text-slate-400" placeholder="Enter your password" />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} className="text-xs font-semibold text-cyan-200 underline-offset-2 hover:underline">
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between text-sm text-slate-300">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded border-white/20 bg-white/5" />
                    Remember me
                  </label>
                  <Link href="/contact" className="text-cyan-200 hover:text-cyan-100">Need help signing in?</Link>
                </div>

                <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-400">
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <label className="block text-sm font-medium text-slate-200">
                  Full Name
                  <input type="text" required value={registerForm.fullName} onChange={(event) => setRegisterForm((prev) => ({ ...prev, fullName: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30" placeholder="Your full name" />
                </label>

                <label className="block text-sm font-medium text-slate-200">
                  Email
                  <input type="email" value={registerForm.email} onChange={(event) => setRegisterForm((prev) => ({ ...prev, email: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30" placeholder="Optional" />
                </label>

                <label className="block text-sm font-medium text-slate-200">
                  Country
                  <input type="text" value={registerForm.country} onChange={(event) => setRegisterForm((prev) => ({ ...prev, country: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30" placeholder="Ethiopia" />
                </label>

                <label className="block text-sm font-medium text-slate-200">
                  Preferred language
                  <select value={registerForm.preferredLanguage} onChange={(event) => setRegisterForm((prev) => ({ ...prev, preferredLanguage: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-white outline-none">
                    <option value="en">English</option>
                    <option value="am">Amharic</option>
                  </select>
                </label>

                <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-400">
                  {isLoading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#07111f]" />}>
      <LoginForm />
    </Suspense>
  );
}
