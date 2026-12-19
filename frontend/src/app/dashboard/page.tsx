'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  Gift,
  PlusCircle,
  Route,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobileDashboard } from '@/components/mobile/MobileDashboard';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { apiFetch, useAuthStore } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import {
  AttendancePlan,
  Event,
  Gift as GiftType,
  PreparationTask,
} from '@festisync/shared';

interface NextActionState {
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  stage: string;
}

function deriveNextAction(
  events: Event[],
  drafts: Event[],
  gifts: GiftType[],
  openTasks: PreparationTask[],
  plans: AttendancePlan[]
): NextActionState {
  if (events.length === 0) {
    return {
      stage: 'Step 1 · Capture',
      title: 'Add your first invitation',
      description:
        'Upload an invitation image, PDF, or paste event text so FestiSync can extract ceremonies and build your schedule.',
      ctaLabel: 'Add Invitation',
      href: '/events/new',
    };
  }
  if (drafts.length > 0) {
    return {
      stage: 'Step 2 · Confirm',
      title: 'Review extracted event details',
      description: `You have ${drafts.length} draft ${drafts.length === 1 ? 'event' : 'events'} awaiting confirmation before syncing to your calendar.`,
      ctaLabel: 'Review Drafts',
      href: `/events/${drafts[0].eventId}`,
    };
  }
  const confirmed = events.filter((e) => e.status === 'CONFIRMED');
  const confirmedWithoutGift = confirmed.find(
    (ev) => !gifts.some((g) => g.eventId === ev.eventId)
  );
  if (confirmedWithoutGift) {
    return {
      stage: 'Step 3 · Gifts',
      title: `Choose a gift for ${confirmedWithoutGift.title}`,
      description:
        'Your event is confirmed, but no gift is tracked yet. Open the Gift Assistant to shortlist ideas within your budget.',
      ctaLabel: 'Choose a Gift',
      href: `/assistant/${confirmedWithoutGift.eventId}`,
    };
  }
  if (openTasks.length > 0) {
    return {
      stage: 'Step 4 · Prepare',
      title: 'Continue preparation',
      description: `You have ${openTasks.length} open preparation ${openTasks.length === 1 ? 'task' : 'tasks'} to complete before your upcoming celebrations.`,
      ctaLabel: 'View Tasks',
      href: `/events/${openTasks[0].eventId}`,
    };
  }
  if (confirmed.length > 0 && plans.length === 0) {
    return {
      stage: 'Step 5 · Attendance',
      title: 'Create an attendance plan',
      description:
        'Check travel times, buffer windows, and ceremony overlaps in the Attendance Planner.',
      ctaLabel: 'Open Planner',
      href: '/planner',
    };
  }
  const nextEv = confirmed[0];
  return {
    stage: 'Step 6 · Ready',
    title: nextEv ? `Review departure for ${nextEv.title}` : 'Everything is organized',
    description:
      'Your invitations, gifts, preparation tasks, and attendance plans are up to date.',
    ctaLabel: 'Open Planner',
    href: '/planner',
  };
}

export default function DashboardPage() {
  const { user, token } = useAuthStore();
  const { isMobile } = useDevicePresentation();

  const { data: eventsRaw, isLoading: eventsLoading } = useQuery<Event[] | { events: Event[] }>({
    queryKey: ['events'],
    queryFn: () => apiFetch<Event[] | { events: Event[] }>('/events'),
    enabled: Boolean(token),
  });
  const events = Array.isArray(eventsRaw) ? eventsRaw : (eventsRaw?.events ?? []);

  const { data: giftsRaw } = useQuery<GiftType[] | { gifts: GiftType[] }>({
    queryKey: ['gifts'],
    queryFn: () => apiFetch<GiftType[] | { gifts: GiftType[] }>('/gifts'),
    enabled: Boolean(token),
  });
  const gifts = Array.isArray(giftsRaw) ? giftsRaw : (giftsRaw?.gifts ?? []);

  const { data: tasksRaw } = useQuery<PreparationTask[] | { tasks: PreparationTask[] }>({
    queryKey: ['tasks'],
    queryFn: () => apiFetch<PreparationTask[] | { tasks: PreparationTask[] }>('/tasks'),
    enabled: Boolean(token),
  });
  const tasks = Array.isArray(tasksRaw) ? tasksRaw : (tasksRaw?.tasks ?? []);

  const { data: plansRaw } = useQuery<AttendancePlan[] | { plans: AttendancePlan[] }>({
    queryKey: ['attendance-plans'],
    queryFn: async () => {
      try {
        return await apiFetch<AttendancePlan[] | { plans: AttendancePlan[] }>('/attendance/plans');
      } catch {
        return [];
      }
    },
    enabled: Boolean(token),
    retry: false,
  });
  const plans = Array.isArray(plansRaw) ? plansRaw : (plansRaw?.plans ?? []);

  const drafts = events.filter((e) => e.status === 'DRAFT');
  const confirmed = events.filter((e) => e.status === 'CONFIRMED');
  const openTasks = tasks.filter((t) => t.status !== 'COMPLETED');
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED');
  const nextAction = deriveNextAction(events, drafts, gifts, openTasks, plans);

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  if (isMobile) {
    return (
      <AppShell>
        <MobileDashboard
          events={events}
          gifts={gifts}
          tasks={tasks}
          plans={plans}
          isLoading={eventsLoading}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Command Center Header */}
        <header className="flex flex-col justify-between gap-4 border-b border-[#D6EAF2] pb-5 dark:border-[#27516A] sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#46BBD5] dark:text-[#69C9DF]">
              {todayLabel} · Event Command Center
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF] sm:text-3xl">
              Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
            </h1>
            <p className="mt-1 text-sm text-[#587487] dark:text-[#A8C2D3]">
              {confirmed.length} confirmed {confirmed.length === 1 ? 'event' : 'events'} ·{' '}
              {openTasks.length} open {openTasks.length === 1 ? 'task' : 'tasks'} · {gifts.length}{' '}
              tracked {gifts.length === 1 ? 'gift' : 'gifts'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeToggle className="md:hidden" />
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6EAF2] bg-white text-[#0B1F33] transition hover:bg-[#EFF8FC] dark:border-[#27516A] dark:bg-[#102B43] dark:text-[#F4FAFF] dark:hover:bg-[#173D59]"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <Link
              href="/planner"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D6EAF2] bg-[#EFF8FC] px-4 py-2.5 text-sm font-semibold text-[#0B1F33] transition hover:bg-[#DDF3F7] dark:border-[#27516A] dark:bg-[#102B43] dark:text-[#F4FAFF] dark:hover:bg-[#173D59]"
            >
              <Route className="h-4 w-4 text-[#46BBD5] dark:text-[#69C9DF]" />
              Open Planner
            </Link>
            <Link
              href="/events/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F33] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173B57] dark:bg-[#69C9DF] dark:text-[#0B1F33] dark:hover:bg-[#DDF3F7]"
            >
              <PlusCircle className="h-4 w-4" />
              Add Invitation
            </Link>
          </div>
        </header>

        {eventsLoading ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-3xl border border-[#D6EAF2] bg-white/80 dark:border-[#27516A] dark:bg-[#102B43]/80">
            <SnowflakeLoader label="Loading your celebrations…" />
          </div>
        ) : (
          /* Asymmetric Command Center Grid */
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Primary Column (8 cols) */}
            <div className="space-y-6 lg:col-span-8">
              {/* 1. Dominant Recommended Next Action */}
              <section className="winter-cyan-panel relative overflow-hidden rounded-3xl border border-[#BCE4EE] bg-gradient-to-br from-[#DDF3F7] via-[#EFF8FC] to-white p-6 shadow-sm dark:border-[#27516A] dark:from-[#164A63] dark:via-[#102B43] dark:to-[#0B2238] sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div className="max-w-xl">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F33]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B1F33] dark:bg-[#69C9DF]/20 dark:text-[#69C9DF]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Recommended Next Action · {nextAction.stage}
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-extrabold text-[#0B1F33] dark:text-[#F4FAFF]">
                      {nextAction.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#173B57] dark:text-[#DDF3F7]/90">
                      {nextAction.description}
                    </p>
                  </div>
                  <Link
                    href={nextAction.href}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0B1F33] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#173B57] dark:bg-[#69C9DF] dark:text-[#0B1F33] dark:hover:bg-[#DDF3F7]"
                  >
                    {nextAction.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>

              {/* 2. Upcoming Events Timeline */}
              <section className="rounded-3xl border border-[#D6EAF2] bg-white p-6 shadow-sm dark:border-[#27516A] dark:bg-[#102B43]">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CalendarDays className="h-5 w-5 text-[#46BBD5] dark:text-[#69C9DF]" />
                    <h2 className="font-display text-lg font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                      Upcoming Celebrations
                    </h2>
                  </div>
                  <Link
                    href="/calendar"
                    className="text-xs font-semibold text-[#46BBD5] hover:underline dark:text-[#69C9DF]"
                  >
                    View Calendar →
                  </Link>
                </div>

                {confirmed.length === 0 ? (
                  <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-[#D6EAF2] bg-[#F8FCFF] p-5 text-center dark:border-[#27516A] dark:bg-[#0B2238] sm:flex-row sm:text-left">
                    <div className="flex items-center gap-4">
                      <img
                        src="/assets/festisync-2d/event-calendar.png"
                        alt=""
                        className="h-12 w-12 object-contain"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                          No confirmed events yet
                        </p>
                        <p className="text-xs text-[#587487] dark:text-[#A8C2D3]">
                          Add an invitation or confirm a draft to populate your timeline.
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/events/new"
                      className="rounded-xl bg-[#0B1F33] px-4 py-2 text-xs font-semibold text-white dark:bg-[#69C9DF] dark:text-[#0B1F33]"
                    >
                      Add Invitation
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {confirmed.slice(0, 4).map((ev) => (
                      <Link
                        key={ev.eventId}
                        href={`/events/${ev.eventId}`}
                        className="flex items-center justify-between rounded-2xl border border-[#D6EAF2] bg-[#F8FCFF] p-4 transition hover:border-[#46BBD5] dark:border-[#27516A] dark:bg-[#0B2238] dark:hover:border-[#69C9DF]"
                      >
                        <div>
                          <p className="font-semibold text-[#0B1F33] dark:text-[#F4FAFF]">
                            {ev.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#587487] dark:text-[#A8C2D3]">
                            {new Date(ev.startAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })}{' '}
                            · {ev.venue?.label || ev.venue?.address || 'Venue TBD'}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#DDF3F7] px-3 py-1 text-xs font-bold text-[#0B1F33] dark:bg-[#164A63] dark:text-[#69C9DF]">
                          Confirmed
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              {/* 3. Preparation & Gift Status Split */}
              <div className="grid gap-6 sm:grid-cols-2">
                <section className="rounded-3xl border border-[#D6EAF2] bg-[#EFF8FC] p-6 dark:border-[#27516A] dark:bg-[#0B2238]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                      Preparation Progress
                    </h3>
                    <CheckCircle2 className="h-4 w-4 text-[#46BBD5] dark:text-[#69C9DF]" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[#0B1F33] dark:text-[#F4FAFF]">
                    {completedTasks.length} / {tasks.length}
                  </p>
                  <p className="text-xs text-[#587487] dark:text-[#A8C2D3]">
                    {openTasks.length === 0
                      ? 'All preparation tasks complete'
                      : `${openTasks.length} tasks remaining`}
                  </p>
                  <Link
                    href="/gifts"
                    className="mt-4 inline-block text-xs font-bold text-[#0B1F33] hover:underline dark:text-[#69C9DF]"
                  >
                    Manage tasks →
                  </Link>
                </section>

                <section className="rounded-3xl border border-[#D6EAF2] bg-white p-6 dark:border-[#27516A] dark:bg-[#102B43]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                      Gift Status
                    </h3>
                    <Gift className="h-4 w-4 text-[#46BBD5] dark:text-[#69C9DF]" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[#0B1F33] dark:text-[#F4FAFF]">
                    {gifts.length}
                  </p>
                  <p className="text-xs text-[#587487] dark:text-[#A8C2D3]">
                    {gifts.length === 0
                      ? 'No gifts selected yet'
                      : 'Tracked across your ceremonies'}
                  </p>
                  <Link
                    href="/assistant"
                    className="mt-4 inline-block text-xs font-bold text-[#0B1F33] hover:underline dark:text-[#69C9DF]"
                  >
                    Open Gift Assistant →
                  </Link>
                </section>
              </div>
            </div>

            {/* Right Secondary Column (4 cols) */}
            <div className="space-y-6 lg:col-span-4">
              {/* Invitation Inbox */}
              <section className="rounded-3xl border border-[#D6EAF2] bg-white p-6 shadow-sm dark:border-[#27516A] dark:bg-[#102B43]">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                    Invitation Inbox
                  </h2>
                  <span className="rounded-full bg-[#EFF8FC] px-2.5 py-0.5 text-xs font-bold text-[#0B1F33] dark:bg-[#173D59] dark:text-[#69C9DF]">
                    {drafts.length}
                  </span>
                </div>
                {drafts.length === 0 ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F8FCFF] p-4 dark:bg-[#0B2238]">
                    <img
                      src="/assets/festisync-2d/invitation-closed.png"
                      alt=""
                      className="h-10 w-10 object-contain"
                    />
                    <p className="text-xs text-[#587487] dark:text-[#A8C2D3]">
                      No pending drafts. New extractions will appear here for review.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {drafts.slice(0, 3).map((d) => (
                      <Link
                        key={d.eventId}
                        href={`/events/${d.eventId}`}
                        className="block rounded-xl border border-[#D6EAF2] bg-[#EFF8FC] p-3 text-sm font-semibold text-[#0B1F33] transition hover:border-[#46BBD5] dark:border-[#27516A] dark:bg-[#173D59] dark:text-[#F4FAFF]"
                      >
                        {d.title}
                        <span className="mt-0.5 block text-xs font-normal text-[#587487] dark:text-[#A8C2D3]">
                          Tap to review & confirm
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              {/* Travel & Attendance */}
              <section className="rounded-3xl border border-[#D6EAF2] bg-[#EFF8FC] p-6 dark:border-[#27516A] dark:bg-[#173D59]/60">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                    Travel & Attendance
                  </h2>
                  <img
                    src="/assets/festisync-2d/attendance-route.png"
                    alt=""
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#587487] dark:text-[#DDF3F7]/85">
                  {plans.length === 0
                    ? 'Generate an attendance plan to calculate travel buffers and resolve overlapping ceremonies.'
                    : `${plans.length} active attendance ${plans.length === 1 ? 'plan' : 'plans'} ready for departure.`}
                </p>
                <Link
                  href="/planner"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F33] hover:underline dark:text-[#69C9DF]"
                >
                  Open Attendance Planner <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
