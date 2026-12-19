'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { Event } from '@festisync/shared';

export default function AssistantIndexPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['assistant-events'],
    queryFn: () => apiFetch<{ events: Event[] }>('/assistant/events'),
  });

  const events = data?.events || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Event-Scoped Gift Assistant</h1>
          <p className="text-sm text-navy/70 dark:text-frost/70">
            Select an event to open its dedicated gift conversation. Context never leaks between events.
          </p>
        </div>

        {isLoading ? (
          <p className="text-sm text-navy/60">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="rounded-panel border border-dashed border-glacier/40 bg-white p-8 text-center dark:bg-ink">
            <p className="text-sm text-navy/75 dark:text-frost/75">
              Create or confirm an event first to start a gift conversation.
            </p>
            <Link
              href="/events/new"
              className="mt-3 inline-block rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
            >
              Add Invitation
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((ev) => (
              <Link
                key={ev.eventId}
                href={`/assistant/${ev.eventId}`}
                className="flex items-center justify-between rounded-card border border-glacier/25 bg-white p-5 shadow-sm transition hover:border-glacier dark:bg-ink"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-glacier" />
                    <h2 className="font-display font-semibold">{ev.title}</h2>
                  </div>
                  <p className="mt-1 text-xs text-navy/70 dark:text-frost/70">
                    {new Date(ev.startAt).toLocaleDateString()} · {ev.venue.address}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-navy/60" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
