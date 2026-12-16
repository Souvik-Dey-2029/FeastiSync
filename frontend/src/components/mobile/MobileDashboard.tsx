'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Inbox,
  MapPin,
  PlusCircle,
  Route,
  Sparkles,
} from 'lucide-react';
import {
  AttendancePlan,
  Event,
  Gift as GiftType,
  PreparationTask,
} from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileDashboardProps {
  events: Event[];
  gifts: GiftType[];
  tasks: PreparationTask[];
  plans: AttendancePlan[];
  isLoading: boolean;
}

function getMobileNextAction(
  events: Event[],
  drafts: Event[],
  gifts: GiftType[],
  openTasks: PreparationTask[],
  plans: AttendancePlan[]
) {
  if (events.length === 0) {
    return {
      badge: 'Get Started',
      title: 'Add your first invitation',
      desc: 'Upload an image, PDF, or paste text to extract event details.',
      cta: 'Add Invitation',
      href: '/events/new',
    };
  }
  if (drafts.length > 0) {
    return {
      badge: 'Needs Review',
      title: 'Review extracted event details',
      desc: `${drafts.length} draft ${drafts.length === 1 ? 'invitation' : 'invitations'} waiting for confirmation.`,
      cta: 'Review Draft',
      href: `/events/${drafts[0].eventId}`,
    };
  }
  const confirmed = events.filter((e) => e.status === 'CONFIRMED');
  const pendingGiftEvent = confirmed.find((ev) => {
    const g = gifts.find((gift) => gift.eventId === ev.eventId);
    return !g || g.purchaseStatus === 'UNDECIDED' || g.purchaseStatus === 'PENDING';
  });
  if (pendingGiftEvent) {
    return {
      badge: 'Gift Planning',
      title: `Prepare gift for ${pendingGiftEvent.title}`,
      desc: 'Get tailored gift ideas scoped to this event.',
      cta: 'Open Gift AI',
      href: `/assistant/${pendingGiftEvent.eventId}`,
    };
  }
  if (openTasks.length > 0) {
    return {
      badge: 'Preparation',
      title: 'Complete your next task',
      desc: openTasks[0].title,
      cta: 'View Tasks',
      href: '/gifts',
    };
  }
  if (confirmed.length > 0 && plans.length === 0) {
    return {
      badge: 'Attendance',
      title: 'Build your travel plan',
      desc: 'Check route estimates and resolve schedule overlaps.',
      cta: 'Open Planner',
      href: '/planner',
    };
  }
  const nextEv = confirmed[0];
  return {
    badge: 'All Set',
    title: nextEv ? `Ready for ${nextEv.title}` : 'Everything is organized',
    desc: 'Review your departure details and confirmed schedule.',
    cta: 'Open Planner',
    href: '/planner',
  };
}

export function MobileDashboard({
  events,
  gifts,
  tasks,
  plans,
  isLoading,
}: MobileDashboardProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading your companion…" />
      </div>
    );
  }

  const drafts = events.filter((e) => e.status === 'DRAFT');
  const confirmed = events
    .filter((e) => e.status === 'CONFIRMED')
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
  const nextEvent = confirmed[0] ?? events[0] ?? null;
  const openTasks = tasks.filter((t) => t.status !== 'COMPLETED');
  const completedTasksCount = tasks.length - openTasks.length;
  const nextAction = getMobileNextAction(events, drafts, gifts, openTasks, plans);
  const confirmedPlan = plans.find((p) => p.status === 'CONFIRMED') ?? plans[0] ?? null;

  return (
    <div className="space-y-4">
      {/* Recommended Next Action */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-glacier/30 bg-gradient-to-br from-frost/70 to-white p-4 shadow-sm dark:border-glacier/25 dark:from-navy/50 dark:to-[#0D2137]"
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-glacier/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink dark:text-glacier">
            <Sparkles className="h-3 w-3" />
            {nextAction.badge}
          </span>
        </div>
        <h2 className="font-display text-lg font-bold leading-snug text-ink dark:text-snow">
          {nextAction.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-navy/75 dark:text-frost/75">
          {nextAction.desc}
        </p>
        <Link
          href={nextAction.href}
          className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-snow transition active:scale-[0.98] dark:bg-glacier dark:text-ink"
        >
          <span>{nextAction.cta}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.section>

      {/* Next Upcoming Event */}
      <section className="rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/60 dark:text-frost/60">
            Next Upcoming Event
          </h3>
          <Link href="/events" className="text-xs font-semibold text-glacier">
            All events
          </Link>
        </div>

        {nextEvent ? (
          <div>
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-base font-bold text-ink dark:text-snow">
                {nextEvent.title}
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  nextEvent.status === 'CONFIRMED'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {nextEvent.status}
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs text-navy/75 dark:text-frost/75">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-glacier" />
                <span>{new Date(nextEvent.startAt).toLocaleString()}</span>
              </div>
              {nextEvent.venue?.address && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-glacier" />
                  <span className="truncate">{nextEvent.venue.address}</span>
                </div>
              )}
            </div>
            <Link
              href={`/events/${nextEvent.eventId}`}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-glacier/30 py-2 text-xs font-semibold text-ink active:scale-[0.98] dark:text-snow"
            >
              <span>Open Event</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="py-2 text-center">
            <p className="text-xs text-navy/70 dark:text-frost/70">No upcoming events yet.</p>
            <Link
              href="/events/new"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-glacier"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Invitation
            </Link>
          </div>
        )}
      </section>

      {/* Invitation Inbox & Preparation Progress */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href={drafts.length > 0 ? `/events/${drafts[0].eventId}` : '/events/new'}
          className="rounded-2xl border border-glacier/20 bg-white p-3.5 active:scale-[0.98] dark:border-glacier/15 dark:bg-[#0D2137]"
        >
          <div className="flex items-center justify-between">
            <Inbox className="h-4 w-4 text-glacier" />
            <span className="rounded-full bg-frost px-2 py-0.5 text-[11px] font-bold text-ink dark:bg-navy dark:text-snow">
              {drafts.length}
            </span>
          </div>
          <p className="mt-2 text-xs font-semibold text-ink dark:text-snow">Invitation Inbox</p>
          <p className="mt-0.5 truncate text-[11px] text-navy/65 dark:text-frost/65">
            {drafts.length > 0 ? drafts[0].title : 'All caught up'}
          </p>
        </Link>

        <Link
          href="/gifts"
          className="rounded-2xl border border-glacier/20 bg-white p-3.5 active:scale-[0.98] dark:border-glacier/15 dark:bg-[#0D2137]"
        >
          <div className="flex items-center justify-between">
            <CheckCircle2 className="h-4 w-4 text-glacier" />
            <span className="rounded-full bg-frost px-2 py-0.5 text-[11px] font-bold text-ink dark:bg-navy dark:text-snow">
              {completedTasksCount}/{tasks.length}
            </span>
          </div>
          <p className="mt-2 text-xs font-semibold text-ink dark:text-snow">Preparation</p>
          <p className="mt-0.5 truncate text-[11px] text-navy/65 dark:text-frost/65">
            {openTasks.length > 0 ? `${openTasks.length} open tasks` : 'All tasks done'}
          </p>
        </Link>
      </div>

      {/* Travel & Attendance */}
      <section className="rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]">
        <div className="mb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Route className="h-4 w-4 text-glacier" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/60 dark:text-frost/60">
              Travel & Attendance
            </h3>
          </div>
          <Link href="/calendar" className="inline-flex items-center gap-1 text-xs font-semibold text-glacier">
            <CalendarDays className="h-3.5 w-3.5" />
            Agenda
          </Link>
        </div>

        {confirmedPlan ? (
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink dark:text-snow">
                {confirmedPlan.items.length} planned{' '}
                {confirmedPlan.items.length === 1 ? 'stop' : 'stops'}
              </p>
              <p className="text-xs text-navy/70 dark:text-frost/70">
                Status: {confirmedPlan.status}
              </p>
            </div>
            <Link
              href="/planner"
              className="shrink-0 rounded-xl bg-frost/80 px-3 py-1.5 text-xs font-semibold text-ink dark:bg-navy/60 dark:text-snow"
            >
              View Plan
            </Link>
          </div>
        ) : (
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-xs text-navy/70 dark:text-frost/70">
              No attendance plan confirmed yet.
            </p>
            <Link
              href="/planner"
              className="shrink-0 rounded-xl bg-frost/80 px-3 py-1.5 text-xs font-semibold text-ink dark:bg-navy/60 dark:text-snow"
            >
              Plan
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
