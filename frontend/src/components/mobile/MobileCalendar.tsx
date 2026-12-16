'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { Event } from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileCalendarProps {
  events: Event[];
  isLoading: boolean;
}

export function MobileCalendar({ events, isLoading }: MobileCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  });

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      ),
    [events]
  );

  const dayEvents = useMemo(
    () =>
      sortedEvents.filter((ev) => ev.startAt.slice(0, 10) === selectedDate),
    [sortedEvents, selectedDate]
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading agenda…" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-glacier/20 bg-white p-3.5 dark:border-glacier/15 dark:bg-[#0D2137]">
        <label className="mb-1.5 block text-xs font-semibold text-navy/70 dark:text-frost/70">
          Jump to date
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full rounded-xl border border-glacier/25 bg-frost/30 px-3 py-2 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-navy/40 dark:text-snow"
        />
      </div>

      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/60 dark:text-frost/60">
          Events on {selectedDate}
        </h2>
        {dayEvents.length === 0 ? (
          <div className="rounded-2xl border border-glacier/20 bg-white p-4 text-center text-xs text-navy/70 dark:border-glacier/15 dark:bg-[#0D2137] dark:text-frost/70">
            No events scheduled for this date.
          </div>
        ) : (
          dayEvents.map((ev) => (
            <Link
              key={ev.eventId}
              href={`/events/${ev.eventId}`}
              className="block rounded-2xl border border-glacier/20 bg-white p-3.5 active:scale-[0.99] dark:border-glacier/15 dark:bg-[#0D2137]"
            >
              <p className="font-display text-sm font-bold text-ink dark:text-snow">
                {ev.title}
              </p>
              <div className="mt-1 flex items-center gap-3 text-[11px] text-navy/70 dark:text-frost/70">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-glacier" />
                  {new Date(ev.startAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {ev.venue?.address && (
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 text-glacier" />
                    {ev.venue.address}
                  </span>
                )}
              </div>
            </Link>
          ))
        )}
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/60 dark:text-frost/60">
          Upcoming Agenda
        </h2>
        {sortedEvents.slice(0, 6).map((ev) => (
          <Link
            key={ev.eventId}
            href={`/events/${ev.eventId}`}
            className="flex items-center justify-between rounded-2xl border border-glacier/20 bg-white p-3.5 active:scale-[0.99] dark:border-glacier/15 dark:bg-[#0D2137]"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-ink dark:text-snow">
                {ev.title}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-navy/70 dark:text-frost/70">
                <CalendarDays className="h-3 w-3 text-glacier" />
                {new Date(ev.startAt).toLocaleDateString()}
              </p>
            </div>
            <span className="ml-2 rounded-full bg-frost px-2 py-0.5 text-[10px] font-semibold text-ink dark:bg-navy dark:text-snow">
              {ev.status}
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
