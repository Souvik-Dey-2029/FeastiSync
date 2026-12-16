'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import { AppShell } from '@/components/AppShell';
import { MobileCalendar } from '@/components/mobile/MobileCalendar';
import { apiFetch } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { Event } from '@festisync/shared';

export default function CalendarPage() {
  const router = useRouter();
  const { isMobile } = useDevicePresentation();
  const { data, isLoading } = useQuery({
    queryKey: ['calendar'],
    queryFn: () => apiFetch<{ events: Event[] }>('/calendar'),
  });

  const fcEvents = (data?.events || []).map((e) => ({
    id: e.eventId,
    title: e.title,
    start: e.startAt,
    end: e.endAt,
    backgroundColor: e.requirement === 'MUST_ATTEND' ? '#0B1F33' : '#173B57',
    borderColor: '#69C9DF',
  }));

  if (isMobile) {
    return (
      <AppShell>
        <MobileCalendar events={data?.events || []} isLoading={isLoading} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Calendar</h1>
          <p className="text-sm text-navy/70 dark:text-frost/70">
            Month, week, day, and agenda views of your confirmed events.
          </p>
        </div>
        <div className="rounded-panel border border-glacier/25 bg-white p-4 shadow-sm dark:bg-ink">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
            }}
            events={fcEvents}
            eventClick={(info) => {
              router.push(`/events/${info.event.id}`);
            }}
            height="auto"
          />
        </div>
      </div>
    </AppShell>
  );
}
