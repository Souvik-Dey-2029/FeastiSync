'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  CheckCircle2,
  Gift,
  MapPin,
  Navigation,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Event, Gift as GiftType, PreparationTask } from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileEventDetailsProps {
  event: Event | undefined;
  gifts: GiftType[];
  tasks: PreparationTask[];
  isLoading: boolean;
  onConfirm: () => void;
  onDelete: () => void;
  confirmPending: boolean;
}

export function MobileEventDetails({
  event,
  gifts,
  tasks,
  isLoading,
  onConfirm,
  onDelete,
  confirmPending,
}: MobileEventDetailsProps) {
  const [tab, setTab] = useState<'info' | 'prep' | 'gift'>('info');

  if (isLoading || !event) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading event…" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <div className="rounded-2xl border border-glacier/25 bg-white p-4 dark:border-glacier/20 dark:bg-[#0D2137]">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink dark:text-snow">
            {event.title}
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              event.status === 'CONFIRMED'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            }`}
          >
            {event.status}
          </span>
        </div>

        <div className="mt-2.5 space-y-1.5 text-xs text-navy/75 dark:text-frost/75">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5 text-glacier" />
            <span>{new Date(event.startAt).toLocaleString()}</span>
          </div>
          {event.venue?.address && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-glacier" />
              <span>{event.venue.address}</span>
            </div>
          )}
        </div>

        {event.status === 'DRAFT' && (
          <button
            type="button"
            disabled={confirmPending}
            onClick={onConfirm}
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow active:scale-[0.98] disabled:opacity-60 dark:bg-glacier dark:text-ink"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{confirmPending ? 'Confirming…' : 'Confirm Event'}</span>
          </button>
        )}
      </div>

      {/* Segmented Control */}
      <div className="grid grid-cols-3 rounded-xl bg-frost/60 p-1 dark:bg-navy/40">
        {([
          { id: 'info', label: 'Details' },
          { id: 'prep', label: `Tasks (${tasks.length})` },
          { id: 'gift', label: `Gifts (${gifts.length})` },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-white text-ink shadow-xs dark:bg-[#0D2137] dark:text-snow'
                : 'text-navy/70 dark:text-frost/70'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="space-y-3 rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-navy/60 dark:text-frost/60">Priority</p>
              <p className="font-semibold text-ink dark:text-snow">{event.priority}</p>
            </div>
            <div>
              <p className="text-navy/60 dark:text-frost/60">Attendance</p>
              <p className="font-semibold text-ink dark:text-snow">
                {event.requirement === 'MUST_ATTEND' ? 'Mandatory' : 'Optional'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Link
              href={`/navigation/${event.eventId}`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-frost/80 py-2.5 text-xs font-semibold text-ink dark:bg-navy/60 dark:text-snow"
            >
              <Navigation className="h-3.5 w-3.5 text-glacier" />
              Navigate
            </Link>
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 px-3.5 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}

      {tab === 'prep' && (
        <div className="space-y-2 rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]">
          {tasks.length === 0 ? (
            <p className="text-xs text-navy/70 dark:text-frost/70">
              No preparation tasks for this event yet.
            </p>
          ) : (
            tasks.map((task) => (
              <div
                key={task.taskId}
                className="flex items-center justify-between rounded-xl bg-frost/40 px-3 py-2 text-xs dark:bg-navy/30"
              >
                <span className={task.status === 'COMPLETED' ? 'line-through opacity-60' : 'font-medium'}>
                  {task.title}
                </span>
                <span className="text-[10px] font-semibold text-glacier">{task.status}</span>
              </div>
            ))
          )}
          <Link
            href="/gifts"
            className="mt-2 inline-block text-xs font-semibold text-glacier"
          >
            Manage all tasks →
          </Link>
        </div>
      )}

      {tab === 'gift' && (
        <div className="space-y-3 rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]">
          {gifts.length === 0 ? (
            <p className="text-xs text-navy/70 dark:text-frost/70">
              No gift selected for this event yet.
            </p>
          ) : (
            gifts.map((g) => (
              <div
                key={g.giftId}
                className="flex items-center justify-between rounded-xl bg-frost/40 px-3 py-2 text-xs dark:bg-navy/30"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Gift className="h-3.5 w-3.5 text-glacier" />
                  {g.name}
                </span>
                <span className="text-[10px] font-semibold text-glacier">{g.purchaseStatus}</span>
              </div>
            ))
          )}
          <Link
            href={`/assistant/${event.eventId}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink py-2.5 text-xs font-semibold text-snow dark:bg-glacier dark:text-ink"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Open Event Gift Assistant
          </Link>
        </div>
      )}
    </div>
  );
}
