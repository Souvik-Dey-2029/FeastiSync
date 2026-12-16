'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { FileText, Image as ImageIcon, PenLine, Sparkles } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { invalidateEventRelated } from '@/lib/queryKeys';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

export function MobileInvitationFlow() {
  const router = useRouter();
  const qc = useQueryClient();
  const [mode, setMode] = useState<'choose' | 'text' | 'manual'>('choose');
  const [rawText, setRawText] = useState('');
  const [title, setTitle] = useState('');
  const [startDateTime, setStartDateTime] = useState('');
  const [venueName, setVenueName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await apiFetch<{ event?: { eventId: string }; eventId?: string }>(
        '/invitations/upload',
        { method: 'POST', body: form }
      );
      await invalidateEventRelated(qc);
      const id = res.event?.eventId || res.eventId;
      router.push(id ? `/events/${id}` : '/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleTextExtract(e: React.FormEvent) {
    e.preventDefault();
    if (!rawText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ event?: { eventId: string }; eventId?: string }>(
        '/invitations/extract-text',
        { method: 'POST', body: JSON.stringify({ text: rawText }) }
      );
      await invalidateEventRelated(qc);
      const id = res.event?.eventId || res.eventId;
      router.push(id ? `/events/${id}` : '/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleManualCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !startDateTime) return;
    setLoading(true);
    setError(null);
    try {
      const iso = new Date(startDateTime).toISOString();
      const res = await apiFetch<{ event: { eventId: string } }>('/events', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          startDateTime: iso,
          endDateTime: new Date(new Date(iso).getTime() + 2 * 3600_000).toISOString(),
          venueName: venueName.trim() || 'TBD',
          status: 'CONFIRMED',
          priority: 'MEDIUM',
        }),
      });
      await invalidateEventRelated(qc, res.event?.eventId);
      router.push(res.event?.eventId ? `/events/${res.event.eventId}` : '/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create event');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <SnowflakeLoader label="Processing invitation…" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl bg-red-500/10 p-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {mode === 'choose' && (
        <div className="space-y-3">
          <p className="text-xs text-navy/75 dark:text-frost/75">
            Choose how to add your invitation:
          </p>

          <label className="flex cursor-pointer items-center gap-3.5 rounded-2xl border border-glacier/25 bg-white p-4 active:scale-[0.99] dark:border-glacier/20 dark:bg-[#0D2137]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-glacier/15 text-glacier">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-ink dark:text-snow">
                Upload Image or PDF
              </p>
              <p className="text-xs text-navy/65 dark:text-frost/65">
                Extract event details automatically
              </p>
            </div>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setMode('text')}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-glacier/25 bg-white p-4 text-left active:scale-[0.99] dark:border-glacier/20 dark:bg-[#0D2137]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-glacier/15 text-glacier">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-ink dark:text-snow">
                Paste Invitation Text
              </p>
              <p className="text-xs text-navy/65 dark:text-frost/65">
                WhatsApp, email, or SMS invite
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('manual')}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-glacier/25 bg-white p-4 text-left active:scale-[0.99] dark:border-glacier/20 dark:bg-[#0D2137]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-glacier/15 text-glacier">
              <PenLine className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-ink dark:text-snow">
                Enter Manually
              </p>
              <p className="text-xs text-navy/65 dark:text-frost/65">
                Quickly create a confirmed event
              </p>
            </div>
          </button>
        </div>
      )}

      {mode === 'text' && (
        <form onSubmit={handleTextExtract} className="space-y-3">
          <textarea
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste invitation message here…"
            className="w-full rounded-2xl border border-glacier/25 bg-white p-3.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-[#0D2137] dark:text-snow"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('choose')}
              className="rounded-xl border border-glacier/30 px-4 py-2.5 text-xs font-semibold"
            >
              Back
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
            >
              <Sparkles className="h-4 w-4" />
              Extract Details
            </button>
          </div>
        </form>
      )}

      {mode === 'manual' && (
        <form onSubmit={handleManualCreate} className="space-y-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            className="w-full rounded-xl border border-glacier/25 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-[#0D2137] dark:text-snow"
          />
          <input
            type="datetime-local"
            required
            value={startDateTime}
            onChange={(e) => setStartDateTime(e.target.value)}
            className="w-full rounded-xl border border-glacier/25 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-[#0D2137] dark:text-snow"
          />
          <input
            type="text"
            value={venueName}
            onChange={(e) => setVenueName(e.target.value)}
            placeholder="Venue name or address"
            className="w-full rounded-xl border border-glacier/25 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-glacier dark:border-glacier/20 dark:bg-[#0D2137] dark:text-snow"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('choose')}
              className="rounded-xl border border-glacier/30 px-4 py-2.5 text-xs font-semibold"
            >
              Back
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-ink py-2.5 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
            >
              Save Event
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
