'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Sparkles, Navigation, Bell, CheckCircle2, Trash2, Plus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobileEventDetails } from '@/components/mobile/MobileEventDetails';
import { apiFetch } from '@/lib/api';
import { invalidateEventRelated } from '@/lib/queryKeys';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { Event, Gift, PreparationTask, Reminder, InvitationFile } from '@festisync/shared';

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { isMobile } = useDevicePresentation();
  const [confirmPending, setConfirmPending] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [remTitle, setRemTitle] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () =>
      apiFetch<{
        event: Event;
        gifts: Gift[];
        tasks: PreparationTask[];
        reminders: Reminder[];
        invitationFile: InvitationFile | null;
      }>(`/events/${id}`),
  });

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim() || !data?.event) return;
    await apiFetch(`/events/${id}/tasks`, {
      method: 'POST',
      body: JSON.stringify({
        title: taskTitle,
        dueAt: data.event.startAt,
        status: 'TODO',
      }),
    });
    setTaskTitle('');
    await qc.invalidateQueries({ queryKey: ['event', id] });
  }

  async function toggleTask(task: PreparationTask) {
    const nextStatus = task.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    await apiFetch(`/tasks/${task.taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    await qc.invalidateQueries({ queryKey: ['event', id] });
  }

  async function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!remTitle.trim() || !data?.event) return;
    const sched = new Date(new Date(data.event.startAt).getTime() - 3600_000).toISOString();
    await apiFetch('/reminders', {
      method: 'POST',
      body: JSON.stringify({
        eventId: id,
        title: remTitle,
        scheduledAt: sched,
      }),
    });
    setRemTitle('');
    await qc.invalidateQueries({ queryKey: ['event', id] });
  }

  async function handleConfirm() {
    setConfirmPending(true);
    try {
      await apiFetch(`/events/${id}/confirm`, { method: 'POST' });
      await invalidateEventRelated(qc, id);
    } finally {
      setConfirmPending(false);
    }
  }

  async function handleDelete() {
    await apiFetch(`/events/${id}`, { method: 'DELETE' });
    await invalidateEventRelated(qc, id);
    router.push('/events');
  }

  if (isMobile) {
    return (
      <AppShell>
        <MobileEventDetails
          event={data?.event}
          gifts={data?.gifts ?? []}
          tasks={data?.tasks ?? []}
          isLoading={isLoading}
          onConfirm={handleConfirm}
          onDelete={handleDelete}
          confirmPending={confirmPending}
        />
      </AppShell>
    );
  }

  if (isLoading) {
    return (
      <AppShell>
        <p className="text-sm text-navy/60">Loading event details...</p>
      </AppShell>
    );
  }

  if (!data?.event) {
    return (
      <AppShell>
        <p className="text-sm text-red-600">Event not found.</p>
      </AppShell>
    );
  }

  const { event, gifts, tasks, reminders, invitationFile } = data;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold">{event.title}</h1>
              <span className="rounded-full bg-frost px-2.5 py-0.5 text-xs font-semibold text-navy dark:bg-navy dark:text-frost">
                {event.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-navy/75 dark:text-frost/75">
              {new Date(event.startAt).toLocaleString()} – {new Date(event.endAt).toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-navy/70 dark:text-frost/70">{event.venue.address}</p>
            {invitationFile && (
              <p className="mt-2 text-xs text-navy/60 dark:text-frost/60">
                Source invitation: {invitationFile.fileName} ({invitationFile.mediaType})
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/assistant/${event.eventId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
            >
              <Sparkles className="h-4 w-4" /> Gift Assistant
            </Link>
            <Link
              href={`/navigation/${event.eventId}`}
              className="inline-flex items-center gap-2 rounded-xl border border-glacier/40 px-4 py-2 text-sm font-semibold"
            >
              <Navigation className="h-4 w-4" /> Navigate
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              aria-label="Delete event"
              className="inline-flex items-center gap-1 rounded-xl border border-red-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Preparation Tasks */}
          <section className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
            <h2 className="font-display text-lg font-semibold">Preparation Tasks</h2>
            <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
              <input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Add preparation task..."
                className="flex-1 rounded-xl border border-glacier/35 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
              />
              <button type="submit" className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink">
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <ul className="mt-4 space-y-2">
              {tasks.map((t) => (
                <li key={t.taskId} className="flex items-center justify-between rounded-xl border border-glacier/20 px-3 py-2 text-sm">
                  <button
                    type="button"
                    onClick={() => toggleTask(t)}
                    className="flex items-center gap-2 text-left"
                  >
                    <CheckCircle2
                      className={`h-4 w-4 ${t.status === 'COMPLETED' ? 'text-emerald-500' : 'text-navy/40'}`}
                    />
                    <span className={t.status === 'COMPLETED' ? 'line-through opacity-60' : ''}>{t.title}</span>
                  </button>
                  <span className="text-xs text-navy/60">{t.status}</span>
                </li>
              ))}
              {tasks.length === 0 && <p className="text-xs text-navy/60">No tasks yet.</p>}
            </ul>
          </section>

          {/* Gifts & Reminders */}
          <section className="space-y-6">
            <div className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Gifts</h2>
                <Link href={`/assistant/${event.eventId}`} className="text-xs font-semibold text-glacier hover:underline">
                  Ask Gift AI
                </Link>
              </div>
              <ul className="mt-3 space-y-2">
                {gifts.map((g) => (
                  <li key={g.giftId} className="flex items-center justify-between rounded-xl border border-glacier/20 px-3 py-2 text-sm">
                    <span>{g.name}</span>
                    <span className="rounded bg-frost px-2 py-0.5 text-xs font-medium text-navy dark:bg-navy dark:text-frost">
                      {g.purchaseStatus}
                    </span>
                  </li>
                ))}
                {gifts.length === 0 && <p className="text-xs text-navy/60">No gift selected yet.</p>}
              </ul>
            </div>

            <div className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
              <h2 className="font-display text-lg font-semibold">Reminders</h2>
              <form onSubmit={handleAddReminder} className="mt-3 flex gap-2">
                <input
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder="Reminder title (1h before)..."
                  className="flex-1 rounded-xl border border-glacier/35 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
                />
                <button type="submit" className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink">
                  <Bell className="h-4 w-4" />
                </button>
              </form>
              <ul className="mt-3 space-y-2">
                {reminders.map((r) => (
                  <li key={r.reminderId} className="flex items-center justify-between rounded-xl border border-glacier/20 px-3 py-2 text-xs">
                    <span>{r.title}</span>
                    <span className="font-semibold">{r.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
