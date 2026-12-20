'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { apiFetch } from '@/lib/api';

export default function OnboardingPage() {
  const router = useRouter();
  const [originAddress, setOriginAddress] = useState('Bistupur, Jamshedpur, Jharkhand 831001');
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
  );
  const [language, setLanguage] = useState('en');
  const [leadMinutes, setLeadMinutes] = useState(60);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          timezone,
          language,
          defaultOrigin: { address: originAddress },
          alertSettings: {
            webPushEnabled: true,
            emailEnabled: false,
            defaultLeadMinutes: leadMinutes,
          },
          onboardingCompleted: true,
        }),
      });
      router.push('/dashboard');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-xl rounded-panel border border-glacier/30 bg-white p-6 shadow-sm dark:bg-ink">
        <h1 className="font-display text-2xl font-bold">Welcome to FestiSync</h1>
        <p className="mt-1 text-sm text-navy/70 dark:text-frost/70">
          Set your default departure origin, timezone, and reminder preferences.
        </p>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label htmlFor="origin" className="block text-sm font-medium">
              Default Departure Origin
            </label>
            <input
              id="origin"
              type="text"
              required
              value={originAddress}
              onChange={(e) => setOriginAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tz" className="block text-sm font-medium">
                Timezone
              </label>
              <input
                id="tz"
                type="text"
                required
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
              />
            </div>
            <div>
              <label htmlFor="lang" className="block text-sm font-medium">
                Language
              </label>
              <select
                id="lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="es">Spanish</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="lead" className="block text-sm font-medium">
              Default Reminder Lead Time (minutes)
            </label>
            <input
              id="lead"
              type="number"
              min={5}
              max={10080}
              value={leadMinutes}
              onChange={(e) => setLeadMinutes(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow hover:bg-navy dark:bg-glacier dark:text-ink"
          >
            {saving ? 'Saving...' : 'Complete Setup'}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
