'use client';

import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/AppShell';
import { MobileSettings } from '@/components/mobile/MobileSettings';
import { apiFetch, useAuthStore } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { UserPreferences } from '@festisync/shared';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { isMobile } = useDevicePresentation();
  const [name, setName] = useState(user?.name || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [origin, setOrigin] = useState('Bistupur, Jamshedpur, Jharkhand 831001');
  const [saved, setSaved] = useState(false);

  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiFetch<{ preferences?: UserPreferences }>('/profile'),
  });

  useEffect(() => {
    if (profileData?.preferences?.defaultOrigin?.address) {
      setOrigin(profileData.preferences.defaultOrigin.address);
    }
  }, [profileData]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        name,
        timezone,
        defaultOrigin: { address: origin },
      }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (isMobile) {
    return (
      <AppShell>
        <MobileSettings
          name={name}
          setName={setName}
          timezone={timezone}
          setTimezone={setTimezone}
          origin={origin}
          setOrigin={setOrigin}
          saved={saved}
          onSave={handleSave}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-xl rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-navy/70 dark:text-frost/70">
          Manage your profile, timezone, and default departure origin.
        </p>

        {saved && (
          <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Preferences saved.
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label htmlFor="s-name" className="block text-sm font-medium">Name</label>
            <input
              id="s-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <div>
            <label htmlFor="s-tz" className="block text-sm font-medium">Timezone</label>
            <input
              id="s-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <div>
            <label htmlFor="s-origin" className="block text-sm font-medium">Default Origin</label>
            <input
              id="s-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
          >
            Save Changes
          </button>
        </form>
      </div>
    </AppShell>
  );
}
