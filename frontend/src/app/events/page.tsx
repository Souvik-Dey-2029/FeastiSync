'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle, Search, MapPin, Clock } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobileEventList } from '@/components/mobile/MobileEventList';
import { apiFetch } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { Event } from '@festisync/shared';

export default function EventsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const { isMobile } = useDevicePresentation();

  const { data, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => apiFetch<{ events: Event[] }>('/events'),
  });

  const events = (data?.events || []).filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.venue.address.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isMobile) {
    return (
      <AppShell>
        <MobileEventList events={data?.events || []} isLoading={isLoading} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold">Events</h1>
            <p className="text-sm text-navy/70 dark:text-frost/70">
              Manage confirmed ceremonies, priorities, and attendance requirements.
            </p>
          </div>
          <Link
            href="/events/new"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
          >
            <PlusCircle className="h-4 w-4" />
            Add Invitation
          </Link>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-navy/50" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event title or venue..."
              className="w-full rounded-xl border border-glacier/35 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-navy dark:bg-ink"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-glacier/35 bg-white px-3 py-2 text-sm dark:bg-ink"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {isLoading ? (
          <p className="text-sm text-navy/60">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="rounded-panel border border-dashed border-glacier/40 bg-white p-8 text-center dark:bg-ink">
            <p className="text-sm text-navy/75 dark:text-frost/75">No matching events found.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((ev) => (
              <Link
                key={ev.eventId}
                href={`/events/${ev.eventId}`}
                className="rounded-card border border-glacier/25 bg-white p-5 shadow-sm transition hover:border-glacier dark:bg-ink"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold">{ev.title}</h2>
                  <span className="rounded-full bg-frost px-2.5 py-0.5 text-xs font-semibold text-navy dark:bg-navy dark:text-frost">
                    {ev.requirement === 'MUST_ATTEND' ? 'Must Attend' : 'Optional'}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-navy/75 dark:text-frost/75">
                  <Clock className="h-3.5 w-3.5 text-glacier" />
                  <span>{new Date(ev.startAt).toLocaleString()}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-navy/75 dark:text-frost/75">
                  <MapPin className="h-3.5 w-3.5 text-glacier" />
                  <span className="truncate">{ev.venue.address}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
