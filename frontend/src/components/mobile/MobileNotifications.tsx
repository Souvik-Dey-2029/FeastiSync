'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, Clock } from 'lucide-react';
import { Reminder } from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileNotificationsProps {
  reminders: Reminder[];
  isLoading: boolean;
  onSnooze?: (reminderId: string) => void;
}

export function MobileNotifications({
  reminders,
  isLoading,
  onSnooze,
}: MobileNotificationsProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading notifications…" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reminders.length === 0 ? (
        <div className="rounded-2xl border border-glacier/20 bg-white p-6 text-center dark:border-glacier/15 dark:bg-[#0D2137]">
          <Bell className="mx-auto h-6 w-6 text-glacier" />
          <p className="mt-2 text-sm font-semibold text-ink dark:text-snow">
            No active reminders
          </p>
          <p className="mt-1 text-xs text-navy/70 dark:text-frost/70">
            Reminders from your confirmed events will appear here.
          </p>
        </div>
      ) : (
        reminders.map((rem) => (
          <div
            key={rem.reminderId}
            className="rounded-2xl border border-glacier/20 bg-white p-3.5 dark:border-glacier/15 dark:bg-[#0D2137]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-ink dark:text-snow">{rem.title}</p>
              <span className="shrink-0 rounded-full bg-frost px-2 py-0.5 text-[10px] font-semibold text-ink dark:bg-navy dark:text-snow">
                {rem.status}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-navy/70 dark:text-frost/70">
              <Clock className="h-3 w-3 text-glacier" />
              {new Date(rem.scheduledAt).toLocaleString()}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              {rem.eventId && (
                <Link
                  href={`/events/${rem.eventId}`}
                  className="rounded-xl bg-frost/80 px-3 py-1.5 text-xs font-semibold text-ink dark:bg-navy/60 dark:text-snow"
                >
                  Open Event
                </Link>
              )}
              {onSnooze && rem.status !== 'SENT' && (
                <button
                  type="button"
                  onClick={() => onSnooze(rem.reminderId)}
                  className="rounded-xl border border-glacier/30 px-3 py-1.5 text-xs font-semibold text-navy dark:text-frost"
                >
                  Snooze
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
