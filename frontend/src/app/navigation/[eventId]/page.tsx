'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { RouteMap } from '@/components/RouteMap';
import { apiFetch } from '@/lib/api';
import { Event } from '@festisync/shared';

export default function NavigationEventPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => apiFetch<{ event: Event }>(`/events/${eventId}`),
  });

  if (isLoading) {
    return (
      <AppShell>
        <p className="text-sm text-navy/60">Loading route...</p>
      </AppShell>
    );
  }

  const ev = data?.event;
  if (!ev) {
    return (
      <AppShell>
        <p className="text-sm text-red-600">Event not found.</p>
      </AppShell>
    );
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue.address)}`;

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold">Navigation — {ev.title}</h1>
            <p className="text-sm text-navy/70 dark:text-frost/70">{ev.venue.address}</p>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
          >
            Open External Maps <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <RouteMap
          points={[
            {
              label: ev.title,
              lat: ev.venue.lat || 37.7749,
              lng: ev.venue.lng || -122.4194,
            },
          ]}
        />
      </div>
    </AppShell>
  );
}
