'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, Gift, Sparkles } from 'lucide-react';
import { Gift as GiftType, PreparationTask } from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileGiftsAndPrepProps {
  gifts: GiftType[];
  tasks: PreparationTask[];
  isLoading: boolean;
  onToggleTask: (task: PreparationTask) => void;
}

export function MobileGiftsAndPrep({
  gifts,
  tasks,
  isLoading,
  onToggleTask,
}: MobileGiftsAndPrepProps) {
  const [tab, setTab] = useState<'tasks' | 'gifts'>('tasks');

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading gifts & tasks…" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 rounded-xl bg-frost/60 p-1 dark:bg-navy/40">
        <button
          type="button"
          onClick={() => setTab('tasks')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'tasks'
              ? 'bg-white text-ink shadow-xs dark:bg-[#0D2137] dark:text-snow'
              : 'text-navy/70 dark:text-frost/70'
          }`}
        >
          Preparation ({tasks.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('gifts')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'gifts'
              ? 'bg-white text-ink shadow-xs dark:bg-[#0D2137] dark:text-snow'
              : 'text-navy/70 dark:text-frost/70'
          }`}
        >
          Gifts ({gifts.length})
        </button>
      </div>

      {tab === 'tasks' ? (
        <div className="space-y-2.5">
          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-glacier/20 bg-white p-6 text-center text-xs text-navy/70 dark:border-glacier/15 dark:bg-[#0D2137] dark:text-frost/70">
              No preparation tasks yet. Open an event to add tasks.
            </div>
          ) : (
            tasks.map((task) => {
              const done = task.status === 'COMPLETED';
              return (
                <button
                  key={task.taskId}
                  type="button"
                  onClick={() => onToggleTask(task)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-glacier/20 bg-white p-3.5 text-left active:scale-[0.99] dark:border-glacier/15 dark:bg-[#0D2137]"
                >
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-glacier" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        done ? 'line-through opacity-60' : 'text-ink dark:text-snow'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-[11px] text-navy/65 dark:text-frost/65">
                      Due: {new Date(task.dueAt).toLocaleDateString()}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {gifts.length === 0 ? (
            <div className="rounded-2xl border border-glacier/20 bg-white p-6 text-center dark:border-glacier/15 dark:bg-[#0D2137]">
              <p className="text-xs text-navy/70 dark:text-frost/70">
                No gifts tracked yet.
              </p>
              <Link
                href="/assistant"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-snow dark:bg-glacier dark:text-ink"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Open Gift Assistant
              </Link>
            </div>
          ) : (
            gifts.map((g) => (
              <Link
                key={g.giftId}
                href={`/assistant/${g.eventId}`}
                className="flex items-center justify-between rounded-2xl border border-glacier/20 bg-white p-3.5 active:scale-[0.99] dark:border-glacier/15 dark:bg-[#0D2137]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-glacier/15 text-glacier">
                    <Gift className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink dark:text-snow">
                      {g.name}
                    </p>
                    <p className="text-[11px] text-navy/65 dark:text-frost/65">
                      {g.budget ? `Budget: ${g.budget}` : 'Tap for Gift AI'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-frost px-2.5 py-0.5 text-[10px] font-semibold text-ink dark:bg-navy dark:text-snow">
                  {g.purchaseStatus}
                </span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
