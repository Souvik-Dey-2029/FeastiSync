'use client';

import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { Event, Message } from '@festisync/shared';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

interface MobileGiftAssistantProps {
  event: Event | undefined;
  messages: Message[];
  isLoading: boolean;
  sending: boolean;
  onSend: (text: string) => Promise<void>;
}

export function MobileGiftAssistant({
  event,
  messages,
  isLoading,
  sending,
  onSend,
}: MobileGiftAssistantProps) {
  const [input, setInput] = useState('');

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Loading Gift Assistant…" />
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input;
    setInput('');
    await onSend(text);
  }

  return (
    <div className="flex min-h-[calc(100vh-145px)] flex-col justify-between gap-3">
      {/* Event Context Banner */}
      {event && (
        <div className="rounded-2xl border border-glacier/25 bg-frost/50 px-3.5 py-2.5 dark:border-glacier/20 dark:bg-navy/40">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-glacier" />
            <p className="truncate text-xs font-bold text-ink dark:text-snow">{event.title}</p>
          </div>
          <p className="mt-0.5 text-[11px] text-navy/70 dark:text-frost/70">
            Event-scoped Gift Assistant
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-2.5 overflow-y-auto py-1">
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-glacier/20 bg-white p-4 text-center text-xs text-navy/70 dark:border-glacier/15 dark:bg-[#0D2137] dark:text-frost/70">
            Ask for gift ideas, budget options, or etiquette tips for this event.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.messageId}
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'ml-auto bg-ink text-snow dark:bg-glacier dark:text-ink'
                  : 'border border-glacier/20 bg-white text-ink dark:border-glacier/15 dark:bg-[#0D2137] dark:text-snow'
              }`}
            >
              {m.content}
            </div>
          ))
        )}
      </div>

      {/* Keyboard-safe Input */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-16 flex items-center gap-2 rounded-2xl border border-glacier/25 bg-white p-1.5 shadow-sm dark:border-glacier/20 dark:bg-[#0D2137]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about gifts or budget…"
          className="flex-1 bg-transparent px-2.5 py-2 text-sm text-ink outline-none dark:text-snow"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-snow disabled:opacity-50 dark:bg-glacier dark:text-ink"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
