'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface MobileSettingsProps {
  name: string;
  setName: (v: string) => void;
  timezone: string;
  setTimezone: (v: string) => void;
  origin: string;
  setOrigin: (v: string) => void;
  saved: boolean;
  onSave: (e: React.FormEvent) => void;
}

export function MobileSettings({
  name,
  setName,
  timezone,
  setTimezone,
  origin,
  setOrigin,
  saved,
  onSave,
}: MobileSettingsProps) {
  return (
    <form
      onSubmit={onSave}
      className="space-y-4 rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]"
    >
      <div>
        <label className="mb-1 block text-xs font-semibold text-navy/70 dark:text-frost/70">
          Display Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-glacier/25 bg-frost/25 px-3 py-2.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-navy/40 dark:text-snow"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy/70 dark:text-frost/70">
          Timezone
        </label>
        <input
          type="text"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="w-full rounded-xl border border-glacier/25 bg-frost/25 px-3 py-2.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-navy/40 dark:text-snow"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy/70 dark:text-frost/70">
          Default Departure Origin
        </label>
        <input
          type="text"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="w-full rounded-xl border border-glacier/25 bg-frost/25 px-3 py-2.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-navy/40 dark:text-snow"
        />
      </div>

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow active:scale-[0.98] dark:bg-glacier dark:text-ink"
      >
        {saved ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            <span>Saved</span>
          </>
        ) : (
          <span>Save Preferences</span>
        )}
      </button>
    </form>
  );
}
