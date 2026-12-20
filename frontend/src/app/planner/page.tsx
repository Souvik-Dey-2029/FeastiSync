'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Route, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobilePlanner } from '@/components/mobile/MobilePlanner';
import { RouteMap } from '@/components/RouteMap';
import { apiFetch } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { AttendancePlan, Event, PlanStrategy, UserPreferences } from '@festisync/shared';

export default function PlannerPage() {
  const qc = useQueryClient();
  const { isMobile } = useDevicePresentation();
  const [origin, setOrigin] = useState('Bistupur, Jamshedpur, Jharkhand 831001');

  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiFetch<{ preferences?: UserPreferences }>('/profile'),
  });

  useEffect(() => {
    if (profileData?.preferences?.defaultOrigin?.address) {
      setOrigin(profileData.preferences.defaultOrigin.address);
    }
  }, [profileData]);
  const [strategy, setStrategy] = useState<PlanStrategy>('MAX_ATTENDANCE');
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [plan, setPlan] = useState<AttendancePlan | null>(null);
  const [loading, setLoading] = useState(false);

  const { data: eventsData } = useQuery({
    queryKey: ['events'],
    queryFn: () => apiFetch<{ events: Event[] }>('/events'),
  });

  const events = (eventsData?.events || []).filter((e) => e.status === 'CONFIRMED');

  async function handleOptimize() {
    if (events.length === 0) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ plan: AttendancePlan }>('/planner/optimize', {
        method: 'POST',
        body: JSON.stringify({
          origin: { address: origin },
          eventIds: events.map((e) => e.eventId),
          strategy,
          bufferMinutes,
        }),
      });
      setPlan(res.plan);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    if (!plan) return;
    const res = await apiFetch<{ plan: AttendancePlan }>(`/planner/${plan.planId}/confirm`, {
      method: 'POST',
    });
    setPlan(res.plan);
    await qc.invalidateQueries({ queryKey: ['planner'] });
  }

  const mapPoints = plan
    ? [
        {
          label: `Origin: ${plan.origin.address}`,
          lat: plan.origin.lat || 22.8046,
          lng: plan.origin.lng || 86.2029,
        },
        ...plan.items
          .filter((i) => i.included)
          .map((i) => {
            const ev = events.find((e) => e.eventId === i.eventId);
            return {
              label: i.eventTitle,
              lat: ev?.venue.lat || 22.8046,
              lng: ev?.venue.lng || 86.2029,
            };
          }),
      ]
    : [];

  if (isMobile) {
    return (
      <AppShell>
        <MobilePlanner
          events={events}
          origin={origin}
          setOrigin={setOrigin}
          strategy={strategy}
          setStrategy={setStrategy}
          plan={plan}
          loading={loading}
          onOptimize={handleOptimize}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Attendance Planner</h1>
          <p className="text-sm text-navy/70 dark:text-frost/70">
            Deterministic constraint-based optimizer balancing travel time, buffers, and event priorities.
          </p>
        </div>

        <div className="grid gap-4 rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="p-origin" className="block text-xs font-semibold uppercase tracking-wider">
              Departure Origin
            </label>
            <input
              id="p-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <div>
            <label htmlFor="p-strat" className="block text-xs font-semibold uppercase tracking-wider">
              Strategy
            </label>
            <select
              id="p-strat"
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as PlanStrategy)}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            >
              <option value="MAX_ATTENDANCE">Maximum Attendance</option>
              <option value="PRIORITY_FIRST">Priority First</option>
              <option value="MIN_TRAVEL">Minimum Travel</option>
            </select>
          </div>
          <div>
            <label htmlFor="p-buf" className="block text-xs font-semibold uppercase tracking-wider">
              Buffer (min)
            </label>
            <input
              id="p-buf"
              type="number"
              min={0}
              max={120}
              value={bufferMinutes}
              onChange={(e) => setBufferMinutes(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
            />
          </div>
          <div className="sm:col-span-4">
            <button
              type="button"
              onClick={handleOptimize}
              disabled={loading || events.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow disabled:opacity-50 dark:bg-glacier dark:text-ink"
            >
              <Route className="h-4 w-4" />
              {loading ? 'Optimizing...' : `Optimize ${events.length} Confirmed Event(s)`}
            </button>
          </div>
        </div>

        {plan && (
          <div className="space-y-4 rounded-panel border border-glacier/30 bg-white p-6 dark:bg-ink">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold">
                  Optimized Schedule ({plan.attendedCount} attended · {plan.totalTravelMinutes} min travel)
                </h2>
                {plan.routeIsEstimate && (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Travel times are estimates (local route adapter). Verify live traffic before departure.
                  </p>
                )}
              </div>
              {plan.status !== 'CONFIRMED' ? (
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" /> Confirm Plan
                </button>
              ) : (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Plan Confirmed
                </span>
              )}
            </div>

            {mapPoints.length > 0 && <RouteMap points={mapPoints} />}

            <div className="space-y-2">
              {plan.items.map((item) => (
                <div
                  key={item.planItemId}
                  className={`flex flex-col justify-between gap-2 rounded-xl border p-3 text-sm sm:flex-row sm:items-center ${
                    item.included
                      ? 'border-glacier/30 bg-frost/20'
                      : 'border-amber-200 bg-amber-50/50 dark:bg-amber-950/20'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{item.eventTitle}</div>
                    <div className="text-xs text-navy/70 dark:text-frost/70">{item.reason}</div>
                  </div>
                  <div className="text-xs font-medium">
                    {item.included
                      ? `${new Date(item.arrivalAt).toLocaleTimeString()} – ${new Date(item.leaveAt).toLocaleTimeString()}`
                      : 'Skipped'}
                  </div>
                </div>
              ))}
            </div>

            {plan.conflicts.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <div className="flex items-center gap-1 font-semibold">
                  <AlertTriangle className="h-4 w-4" /> Conflict Explanations
                </div>
                <ul className="mt-1 list-disc pl-5">
                  {plan.conflicts.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
