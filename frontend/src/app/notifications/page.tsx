'use client';

import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Clock, Trash2, Send } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobileNotifications } from '@/components/mobile/MobileNotifications';
import { apiFetch } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { NotificationLog, Reminder } from '@festisync/shared';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { isMobile } = useDevicePresentation();

  const { data: remData, isLoading } = useQuery({
    queryKey: ['reminders'],
    queryFn: () => apiFetch<{ reminders: Reminder[] }>('/reminders'),
  });
  const { data: logsData } = useQuery({
    queryKey: ['notification-logs'],
    queryFn: () => apiFetch<{ logs: NotificationLog[] }>('/notifications/logs'),
  });

  async function handleSnooze(id: string) {
    await apiFetch(`/reminders/${id}/snooze`, {
      method: 'POST',
      body: JSON.stringify({ snoozeMinutes: 15 }),
    });
    await qc.invalidateQueries({ queryKey: ['reminders'] });
  }

  if (isMobile) {
    return (
      <AppShell>
        <MobileNotifications
          reminders={remData?.reminders || []}
          isLoading={isLoading}
          onSnooze={handleSnooze}
        />
      </AppShell>
    );
  }

  async function handleDeliver(id: string) {
    await apiFetch(`/reminders/${id}/deliver`, { method: 'POST' });
    await qc.invalidateQueries({ queryKey: ['reminders'] });
    await qc.invalidateQueries({ queryKey: ['notification-logs'] });
  }

  async function handleDelete(id: string) {
    await apiFetch(`/reminders/${id}`, { method: 'DELETE' });
    await qc.invalidateQueries({ queryKey: ['reminders'] });
  }

  const reminders = remData?.reminders || [];
  const logs = logsData?.logs || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Reminders & Notifications</h1>
          <p className="text-sm text-navy/70 dark:text-frost/70">
            Scheduled EventBridge reminders, snooze controls, and delivery audit logs.
          </p>
        </div>

        <section className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
          <h2 className="font-display text-lg font-semibold">Active Reminders</h2>
          {reminders.length === 0 ? (
            <p className="mt-2 text-sm text-navy/60">No reminders scheduled yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {reminders.map((r) => (
                <div key={r.reminderId} className="flex flex-col justify-between gap-3 rounded-xl border border-glacier/20 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 font-semibold">
                      <Bell className="h-4 w-4 text-glacier" />
                      <span>{r.title}</span>
                    </div>
                    <div className="mt-1 text-xs text-navy/70 dark:text-frost/70">
                      {new Date(r.scheduledAt).toLocaleString()} · Status: {r.status} · v{r.version}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSnooze(r.reminderId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-glacier/35 px-2.5 py-1.5 text-xs font-medium"
                    >
                      <Clock className="h-3.5 w-3.5" /> Snooze 15m
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeliver(r.reminderId)}
                      className="inline-flex items-center gap-1 rounded-lg bg-frost px-2.5 py-1.5 text-xs font-semibold text-navy dark:bg-navy dark:text-frost"
                    >
                      <Send className="h-3.5 w-3.5" /> Test Deliver
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r.reminderId)}
                      aria-label="Delete reminder"
                      className="rounded-lg border border-red-200 p-1.5 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
          <h2 className="font-display text-lg font-semibold">Delivery Logs</h2>
          {logs.length === 0 ? (
            <p className="mt-2 text-sm text-navy/60">No delivery attempts logged yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {logs.map((l) => (
                <li key={l.logId} className="flex items-center justify-between rounded-xl border border-glacier/20 px-3 py-2 text-xs">
                  <span>{l.detail}</span>
                  <span className="font-semibold">{l.result}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
