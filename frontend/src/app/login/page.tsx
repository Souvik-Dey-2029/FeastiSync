'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, useAuthStore } from '@/lib/api';
import { User } from '@festisync/shared';

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: User; authMode?: 'cognito' | 'local-dev' }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      setSession(res.token, res.user, res.authMode || 'local-dev');
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-frost/60 to-snow px-4 dark:from-[#071320] dark:to-ink">
      <div className="w-full max-w-md rounded-panel border border-glacier/30 bg-white/90 p-8 shadow-xl backdrop-blur-md dark:bg-ink/90">
        <div className="mb-6">
          <Link href="/" className="font-display text-2xl font-bold text-ink dark:text-snow">
            Festi<span className="text-glacier">Sync</span>
          </Link>
          <h1 className="mt-3 font-display text-xl font-semibold">Sign in to your account</h1>
          <p className="mt-1 text-sm text-navy/70 dark:text-frost/70">
            Local development authentication adapter active.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2.5 text-sm outline-none focus:border-navy dark:bg-[#071320]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2.5 text-sm outline-none focus:border-navy dark:bg-[#071320]"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow transition hover:bg-navy disabled:opacity-60 dark:bg-glacier dark:text-ink"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <button
          type="button"
          disabled={loading}
          onClick={async () => {
            setError('');
            setLoading(true);
            try {
              const res = await apiFetch<{ token: string; user: User; authMode?: 'cognito' | 'local-dev' }>(
                '/auth/login',
                {
                  method: 'POST',
                  body: JSON.stringify({
                    email: 'demo@festisync.app',
                    password: 'DemoFestiSync2027!',
                  }),
                }
              );
              setSession(res.token, res.user, res.authMode || 'local-dev');
              router.push('/dashboard');
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Demo login failed');
            } finally {
              setLoading(false);
            }
          }}
          className="mt-3 w-full rounded-xl border border-glacier/50 bg-frost/60 py-2.5 text-sm font-semibold text-ink transition hover:bg-frost disabled:opacity-60 dark:bg-[#0D2238] dark:text-snow"
        >
          Continue as Demo User (Kolkata, India)
        </button>

        <p className="mt-6 text-center text-sm text-navy/75 dark:text-frost/75">
          New to FestiSync?{' '}
          <Link href="/register" className="font-semibold text-ink underline dark:text-glacier">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
