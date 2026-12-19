'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Inbox } from 'lucide-react';

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className="animate-pulse space-y-3 rounded-card border border-glacier/20 bg-white p-5 dark:bg-ink"
    >
      <div className="h-4 w-1/3 rounded bg-frost dark:bg-navy/50" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-3 w-full rounded bg-frost/70 dark:bg-navy/30" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-panel border border-dashed border-glacier/40 bg-white/80 p-8 text-center dark:bg-ink/80">
      <Inbox className="mx-auto h-8 w-8 text-glacier" aria-hidden="true" />
      <h3 className="mt-3 font-display text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-navy/70 dark:text-frost/70">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function SuccessBanner({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
