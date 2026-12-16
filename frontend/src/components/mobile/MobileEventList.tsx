'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, MapPin, PlusCircle, Search } from 'lucide-react';
import { Event } from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileEventListProps {
  events: Event[];
  isLoading: boolean;
}

export function MobileEventList({ events, isLoading }: MobileEventListProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CONFIRMED' | 'DRAFT'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((ev) => (statusFilter === 'ALL' ? true : ev.status === statusFilter))
      .filter((ev) =>
        q
          ? ev.title.toLowerCase().includes(q) ||
            (ev.venue?.address ?? '').toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
  }, [events, query, statusFilter]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading events…" />
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/50 dark:text-frost/50" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events or venues…"
          className="w-full rounded-xl border border-glacier/25 bg-white py-2.5 pl-10 pr-3 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-[#0D2137] dark:text-snow"
        />
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2">
        {(['ALL', 'CONFIRMED', 'DRAFT'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              statusFilter === tab
                ? 'bg-ink text-snow dark:bg-glacier dark:text-ink'
                : 'bg-frost/60 text-navy/80 dark:bg-navy/40 dark:text-frost/80'
            }`}
          >
            {tab === 'ALL' ? 'All' : tab === 'CONFIRMED' ? 'Confirmed' : 'Drafts'}
          </button>
        ))}
      </div>

      {/* Event Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-glacier/20 bg-white p-6 text-center dark:border-glacier/15 dark:bg-[#0D2137]">
          <p className="text-sm font-semibold text-ink dark:text-snow">No matching events</p>
          <p className="mt-1 text-xs text-navy/70 dark:text-frost/70">
            Add an invitation or adjust your filters.
          </p>
          <Link
            href="/events/new"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-snow dark:bg-glacier dark:text-ink"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add Invitation
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ev) => {
            const dt = new Date(ev.startAt);
            return (
              <Link
                key={ev.eventId}
                href={`/events/${ev.eventId}`}
                className="flex items-center gap-3 rounded-2xl border border-glacier/20 bg-white p-3.5 transition active:scale-[0.99] dark:border-glacier/15 dark:bg-[#0D2137]"
              >
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-frost/70 text-ink dark:bg-navy/60 dark:text-snow">
                  <span className="text-[10px] font-bold uppercase text-glacier">
                    {dt.toLocaleString('en-US', { month: 'short' })}
                  </span>
                  <span className="font-display text-base font-bold leading-none">
                    {dt.getDate()}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-display text-sm font-bold text-ink dark:text-snow">
                      {ev.title}
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        ev.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-navy/70 dark:text-frost/70">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3 w-3 text-glacier" />
                      {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {ev.venue?.address && (
                      <span className="inline-flex min-w-0 items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0 text-glacier" />
                        <span className="truncate">{ev.venue.address}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
