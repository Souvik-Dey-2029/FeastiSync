'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Map, Route } from 'lucide-react';
import { AttendancePlan, Event, PlanStrategy } from '@festisync/shared';
import { RouteMap } from '@/components/RouteMap';

interface MobilePlannerProps {
  events: Event[];
  origin: string;
  setOrigin: (v: string) => void;
  strategy: PlanStrategy;
  setStrategy: (v: PlanStrategy) => void;
  plan: AttendancePlan | null;
  loading: boolean;
  onOptimize: () => void;
  onConfirm?: () => void;
}

export function MobilePlanner({
  events,
  origin,
  setOrigin,
  strategy,
  setStrategy,
  plan,
  loading,
  onOptimize,
  onConfirm,
}: MobilePlannerProps) {
  const [showMap, setShowMap] = useState(false);

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-glacier/20 bg-white p-4 dark:border-glacier/15 dark:bg-[#0D2137]">
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy/70 dark:text-frost/70">
            Departure Origin
          </label>
          <input
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="w-full rounded-xl border border-glacier/25 bg-frost/25 px-3 py-2 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-navy/40 dark:text-snow"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy/70 dark:text-frost/70">
            Strategy
          </label>
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value as PlanStrategy)}
            className="w-full rounded-xl border border-glacier/25 bg-frost/25 px-3 py-2 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-navy/40 dark:text-snow"
          >
            <option value="MAX_ATTENDANCE">Maximize Attendance</option>
            <option value="MIN_TRAVEL">Minimize Travel</option>
            <option value="PRIORITY_FIRST">Priority First</option>
          </select>
        </div>

        <button
          type="button"
          disabled={loading || events.length === 0}
          onClick={onOptimize}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow active:scale-[0.98] disabled:opacity-50 dark:bg-glacier dark:text-ink"
        >
          <Route className="h-4 w-4" />
          <span>{loading ? 'Optimizing…' : `Optimize (${events.length} events)`}</span>
        </button>
      </div>

      {plan && (
        <div className="space-y-3 rounded-2xl border border-glacier/25 bg-white p-4 dark:border-glacier/20 dark:bg-[#0D2137]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-ink dark:text-snow">
              Feasible Plan ({plan.items.length} stops)
            </h2>
            <button
              type="button"
              onClick={() => setShowMap((s) => !s)}
              className="inline-flex items-center gap-1 rounded-xl bg-frost/80 px-2.5 py-1 text-xs font-semibold text-ink dark:bg-navy/60 dark:text-snow"
            >
              <Map className="h-3.5 w-3.5 text-glacier" />
              {showMap ? 'Hide Map' : 'Map'}
            </button>
          </div>

          {showMap && (
            <div className="h-56 overflow-hidden rounded-xl border border-glacier/20">
              <RouteMap
                points={plan.items.map((item, idx) => {
                  const ev = events.find((e) => e.eventId === item.eventId);
                  return {
                    label: ev?.title ?? `Stop ${idx + 1}`,
                    lat: ev?.venue?.lat ?? 37.7749,
                    lng: ev?.venue?.lng ?? -122.4194,
                  };
                })}
              />
            </div>
          )}

          {plan.conflicts && plan.conflicts.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{plan.conflicts.length} schedule conflict(s) detected.</span>
            </div>
          )}

          <div className="space-y-2">
            {plan.items.map((item, idx) => (
              <div
                key={`${item.eventId}-${idx}`}
                className="rounded-xl bg-frost/40 px-3 py-2 text-xs dark:bg-navy/30"
              >
                <p className="font-semibold text-ink dark:text-snow">
                  Stop {idx + 1}: {events.find((e) => e.eventId === item.eventId)?.title ?? item.eventId}
                </p>
                <p className="text-[11px] text-navy/70 dark:text-frost/70">
                  Travel: {item.travelMinutes ?? 0} min
                </p>
              </div>
            ))}
          </div>

          {onConfirm && plan.status !== 'CONFIRMED' && (
            <button
              type="button"
              onClick={onConfirm}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white active:scale-[0.98]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm Plan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
