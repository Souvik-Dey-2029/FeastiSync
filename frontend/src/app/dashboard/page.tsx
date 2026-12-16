'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { CalendarDays, Gift, PlusCircle, Route, CheckSquare, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { Event, Gift as GiftType, PreparationTask } from '@festisync/shared';

export default function DashboardPage() {
  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => apiFetch<{ events: Event[] }>('/events'),
  });
  const { data: giftsData } = useQuery({
    queryKey: ['gifts'],
    queryFn: () => apiFetch<{ gifts: GiftType[] }>('/gifts'),
  });
  const { data: tasksData } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => apiFetch<{ tasks: PreparationTask[] }>('/tasks'),
  });

  const events = eventsData?.events || [];
  const upcoming = events.filter((e) => e.status === 'CONFIRMED').slice(0, 4);
  const gifts = giftsData?.gifts || [];
  const tasks = tasksData?.tasks || [];
  const openTasks = tasks.filter((t) => t.status === 'TODO' || t.status === 'IN_PROGRESS');

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Celebration Overview</h1>
            <p className="text-sm text-navy/70 dark:text-frost/70">
              Your confirmed events, preparation progress, and attendance readiness.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/events/new"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow hover:bg-navy dark:bg-glacier dark:text-ink"
            >
              <PlusCircle className="h-4 w-4" />
              Add Invitation
            </Link>
            <Link
              href="/planner"
              className="inline-flex items-center gap-2 rounded-xl border border-glacier/40 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-frost/50 dark:bg-ink dark:text-snow"
            >
              <Route className="h-4 w-4" />
              Plan Attendance
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24 }}
            className="rounded-card border border-glacier/25 bg-white p-5 shadow-sm dark:bg-ink"
          >
            <div className="flex items-center justify-between text-navy/70 dark:text-frost/70">
              <span className="text-xs font-semibold uppercase tracking-wider">Confirmed Events</span>
              <CalendarDays className="h-4 w-4 text-glacier" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{upcoming.length}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.05 }}
            className="rounded-card border border-glacier/25 bg-white p-5 shadow-sm dark:bg-ink"
          >
            <div className="flex items-center justify-between text-navy/70 dark:text-frost/70">
              <span className="text-xs font-semibold uppercase tracking-wider">Open Prep Tasks</span>
              <CheckSquare className="h-4 w-4 text-glacier" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{openTasks.length}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.1 }}
            className="rounded-card border border-glacier/25 bg-white p-5 shadow-sm dark:bg-ink"
          >
            <div className="flex items-center justify-between text-navy/70 dark:text-frost/70">
              <span className="text-xs font-semibold uppercase tracking-wider">Gifts Tracked</span>
              <Gift className="h-4 w-4 text-gold" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{gifts.length}</div>
          </motion.div>
        </div>

        {/* Upcoming Events */}
        <section className="rounded-panel border border-glacier/25 bg-white p-6 shadow-sm dark:bg-ink">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Upcoming Events</h2>
            <Link href="/events" className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline dark:text-glacier">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <p className="text-sm text-navy/60 dark:text-frost/60">Loading events...</p>
          ) : upcoming.length === 0 ? (
            <div className="rounded-card border border-dashed border-glacier/40 bg-frost/20 p-6 text-center">
              <p className="text-sm text-navy/80 dark:text-frost/80">
                No confirmed events yet. Upload or paste an invitation to extract your first ceremony.
              </p>
              <Link
                href="/events/new"
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
              >
                <PlusCircle className="h-4 w-4" />
                Add Invitation
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {upcoming.map((ev) => (
                <Link
                  key={ev.eventId}
                  href={`/events/${ev.eventId}`}
                  className="group rounded-card border border-glacier/20 bg-snow/60 p-4 transition hover:-translate-y-0.5 hover:border-glacier/50 hover:shadow-sm dark:bg-[#071320]/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-semibold text-ink group-hover:text-navy dark:text-snow">
                      {ev.title}
                    </h3>
                    <span className="rounded-full bg-frost px-2.5 py-0.5 text-[11px] font-semibold text-navy dark:bg-navy dark:text-frost">
                      P{ev.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-navy/75 dark:text-frost/75">
                    {new Date(ev.startAt).toLocaleString()}
                  </p>
                  <p className="mt-1 truncate text-xs text-navy/65 dark:text-frost/65">
                    {ev.venue.address}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
