'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Send, Check, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobileGiftAssistant } from '@/components/mobile/MobileGiftAssistant';
import { apiFetch } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { Event, GiftRecommendation, Message } from '@festisync/shared';

export default function EventAssistantPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const qc = useQueryClient();
  const { isMobile } = useDevicePresentation();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedGiftMsg, setSelectedGiftMsg] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['conversation', eventId],
    queryFn: () =>
      apiFetch<{ event: Event; messages: Message[] }>(`/events/${eventId}/conversation`),
  });

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    try {
      await apiFetch(`/events/${eventId}/conversation/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: input }),
      });
      setInput('');
      await qc.invalidateQueries({ queryKey: ['conversation', eventId] });
    } finally {
      setSending(false);
    }
  }

  async function handleSelectGift(rec: GiftRecommendation) {
    await apiFetch(`/events/${eventId}/gifts`, {
      method: 'POST',
      body: JSON.stringify({
        name: rec.name,
        estimatedRange: rec.estimatedPriceRange,
        notes: rec.suitabilityReason,
        purchaseStatus: 'SELECTED',
      }),
    });
    setSelectedGiftMsg(`Saved "${rec.name}" to this event's gifts.`);
    await qc.invalidateQueries({ queryKey: ['gifts'] });
  }

  if (isMobile) {
    return (
      <AppShell>
        <MobileGiftAssistant
          event={data?.event}
          messages={data?.messages ?? []}
          isLoading={isLoading}
          sending={sending}
          onSend={async (text) => {
            setSending(true);
            try {
              await apiFetch(`/events/${eventId}/conversation/messages`, {
                method: 'POST',
                body: JSON.stringify({ content: text }),
              });
              await qc.invalidateQueries({ queryKey: ['conversation', eventId] });
            } finally {
              setSending(false);
            }
          }}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        <div className="rounded-panel border border-glacier/25 bg-white p-5 dark:bg-ink">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-glacier" />
            <h1 className="font-display text-xl font-bold">
              {data?.event ? `Gift Assistant — ${data.event.title}` : 'Gift Assistant'}
            </h1>
          </div>
          <p className="mt-1 text-xs text-navy/70 dark:text-frost/70">
            Scoped strictly to this event. Estimated price ranges are approximate.
          </p>
        </div>

        {selectedGiftMsg && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
            {selectedGiftMsg}
          </div>
        )}

        <div className="space-y-4 rounded-panel border border-glacier/25 bg-white p-5 dark:bg-ink">
          {isLoading ? (
            <p className="text-sm text-navy/60">Loading conversation...</p>
          ) : (
            <div className="space-y-4">
              {(data?.messages || []).map((m) => (
                <div
                  key={m.messageId}
                  className={`rounded-2xl p-4 text-sm ${
                    m.role === 'user'
                      ? 'ml-auto max-w-[85%] bg-ink text-snow dark:bg-glacier dark:text-ink'
                      : 'mr-auto max-w-[90%] border border-glacier/25 bg-snow dark:bg-[#071320]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.recommendations && m.recommendations.length > 0 && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      {m.recommendations.map((rec) => (
                        <div
                          key={rec.name}
                          className="flex flex-col justify-between rounded-xl border border-glacier/30 bg-white p-3 text-xs dark:bg-ink"
                        >
                          <div>
                            <div className="font-semibold text-ink dark:text-snow">{rec.name}</div>
                            <div className="mt-1 font-medium text-gold">{rec.estimatedPriceRange}</div>
                            <p className="mt-1 text-navy/70 dark:text-frost/70">{rec.suitabilityReason}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSelectGift(rec)}
                            className="mt-3 inline-flex items-center justify-center gap-1 rounded-lg bg-frost px-2.5 py-1.5 font-semibold text-navy hover:bg-glacier/30 dark:bg-navy dark:text-frost"
                          >
                            <Check className="h-3.5 w-3.5" /> Select Gift
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSend} className="flex gap-2 border-t border-glacier/20 pt-4">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for gift ideas (e.g. 'Close friend, loves tea, budget $75')..."
              className="flex-1 rounded-xl border border-glacier/40 bg-snow px-3 py-2.5 text-sm dark:bg-[#071320]"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-snow disabled:opacity-50 dark:bg-glacier dark:text-ink"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
