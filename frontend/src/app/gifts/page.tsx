'use client';

import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppShell } from '@/components/AppShell';
import { MobileGiftsAndPrep } from '@/components/mobile/MobileGiftsAndPrep';
import { apiFetch } from '@/lib/api';
import { invalidateEventRelated } from '@/lib/queryKeys';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { Gift, GiftStatus, PreparationTask } from '@festisync/shared';

const GIFT_STATUSES: GiftStatus[] = [
  'UNDECIDED',
  'SELECTED',
  'ORDERED',
  'RECEIVED',
  'READY',
  'DELIVERED',
  'NOT_REQUIRED',
  'PENDING',
];

export default function GiftsAndPrepPage() {
  const qc = useQueryClient();
  const { isMobile } = useDevicePresentation();

  const { data: giftsData, isLoading: giftsLoading } = useQuery({
    queryKey: ['gifts'],
    queryFn: () => apiFetch<{ gifts: Gift[] }>('/gifts'),
  });
  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => apiFetch<{ tasks: PreparationTask[] }>('/tasks'),
  });

  if (isMobile) {
    return (
      <AppShell>
        <MobileGiftsAndPrep
          gifts={giftsData?.gifts || []}
          tasks={tasksData?.tasks || []}
          isLoading={giftsLoading || tasksLoading}
          onToggleTask={async (task) => {
            const nextStatus = task.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
            await apiFetch(`/tasks/${task.taskId}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: nextStatus }),
            });
            await invalidateEventRelated(qc, task.eventId);
          }}
        />
      </AppShell>
    );
  }

  async function updateGiftStatus(giftId: string, purchaseStatus: GiftStatus) {
    await apiFetch(`/gifts/${giftId}`, {
      method: 'PATCH',
      body: JSON.stringify({ purchaseStatus }),
    });
    await qc.invalidateQueries({ queryKey: ['gifts'] });
  }

  const gifts = giftsData?.gifts || [];
  const tasks = tasksData?.tasks || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Gifts & Preparation</h1>
          <p className="text-sm text-navy/70 dark:text-frost/70">
            Track gift purchase lifecycles and preparation deadlines across all events.
          </p>
        </div>

        <section className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
          <h2 className="font-display text-lg font-semibold">Gifts</h2>
          {gifts.length === 0 ? (
            <p className="mt-2 text-sm text-navy/60">No gifts tracked yet. Use the Gift Assistant on any event.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {gifts.map((g) => (
                <div
                  key={g.giftId}
                  className="flex flex-col justify-between gap-3 rounded-card border border-glacier/20 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="font-semibold">{g.name}</div>
                    <div className="text-xs text-navy/70 dark:text-frost/70">
                      {g.estimatedRange || `$${g.budget}`} {g.notes ? `· ${g.notes}` : ''}
                    </div>
                  </div>
                  <select
                    value={g.purchaseStatus}
                    onChange={(e) => updateGiftStatus(g.giftId, e.target.value as GiftStatus)}
                    aria-label={`Status for ${g.name}`}
                    className="rounded-xl border border-glacier/35 bg-snow px-3 py-1.5 text-xs font-semibold dark:bg-[#071320]"
                  >
                    {GIFT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
          <h2 className="font-display text-lg font-semibold">Preparation Tasks</h2>
          {tasks.length === 0 ? (
            <p className="mt-2 text-sm text-navy/60">No preparation tasks yet.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {tasks.map((t) => (
                <div key={t.taskId} className="flex items-center justify-between rounded-xl border border-glacier/20 px-4 py-2.5 text-sm">
                  <span className={t.status === 'COMPLETED' ? 'line-through opacity-60' : ''}>{t.title}</span>
                  <span className="text-xs font-medium text-navy/70 dark:text-frost/70">{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
