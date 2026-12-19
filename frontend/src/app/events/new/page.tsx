'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { FileText, Upload, Mic, PenLine, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MobileInvitationFlow } from '@/components/mobile/MobileInvitationFlow';
import { apiFetch } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { ExtractedEventCandidate, ExtractionJob } from '@festisync/shared';

type Tab = 'text' | 'file' | 'manual';

interface DraftRow {
  candidateId: string;
  title: string;
  description: string;
  category: string;
  startAtLocal: string;
  endAtLocal: string;
  venueAddress: string;
  priority: number;
  minAttendanceMinutes: number;
  requirement: 'MUST_ATTEND' | 'OPTIONAL';
  uncertainFields: string[];
  missingFields: string[];
  evidence?: string;
}

function toLocalInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 86400000);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function NewEventPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { isMobile } = useDevicePresentation();
  const [tab, setTab] = useState<Tab>('text');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [job, setJob] = useState<ExtractionJob | null>(null);
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Manual state
  const [manualTitle, setManualTitle] = useState('');
  const [manualStart, setManualStart] = useState(toLocalInput());
  const [manualEnd, setManualEnd] = useState(toLocalInput(new Date(Date.now() + 90000000).toISOString()));
  const [manualVenue, setManualVenue] = useState('');
  const [manualPriority, setManualPriority] = useState(2);
  const [manualReq, setManualReq] = useState<'MUST_ATTEND' | 'OPTIONAL'>('MUST_ATTEND');

  function loadCandidates(candidates: ExtractedEventCandidate[]) {
    setDrafts(
      candidates.map((c) => ({
        candidateId: c.candidateId,
        title: c.title,
        description: c.description || '',
        category: c.category || 'Ceremony',
        startAtLocal: toLocalInput(c.startAt),
        endAtLocal: toLocalInput(c.endAt),
        venueAddress: c.venueAddress || '',
        priority: 2,
        minAttendanceMinutes: 60,
        requirement: 'OPTIONAL',
        uncertainFields: c.uncertainFields,
        missingFields: c.missingFields,
        evidence: c.evidence,
      }))
    );
  }

  async function handleExtractText(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ job: ExtractionJob }>('/extraction/text', {
        method: 'POST',
        body: JSON.stringify({ text: rawText }),
      });
      setJob(res.job);
      loadCandidates(res.job.draftPayload.candidates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleExtractFile(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const mediaType = file.type.includes('pdf')
        ? 'PDF'
        : file.type.startsWith('audio/')
          ? 'VOICE'
          : 'IMAGE';
      const presign = await apiFetch<{ fileId: string; s3Key: string; uploadUrl: string }>(
        '/uploads/presign',
        {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            mediaType,
          }),
        }
      );

      await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });

      const endpoint =
        mediaType === 'PDF'
          ? '/extraction/pdf'
          : mediaType === 'VOICE'
            ? '/extraction/voice'
            : '/extraction/image';

      const res = await apiFetch<{ job: ExtractionJob }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          fileId: presign.fileId,
          s3Key: presign.s3Key,
          mimeType: file.type,
        }),
      });
      setJob(res.job);
      loadCandidates(res.job.draftPayload.candidates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload/extraction failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmDrafts() {
    if (!job || drafts.length === 0) return;
    setError('');
    setLoading(true);
    try {
      await apiFetch(`/extraction/jobs/${job.jobId}/confirm`, {
        method: 'POST',
        body: JSON.stringify({
          candidates: drafts.map((d) => ({
            title: d.title,
            description: d.description,
            category: d.category,
            startAt: new Date(d.startAtLocal).toISOString(),
            endAt: new Date(d.endAtLocal).toISOString(),
            venue: { address: d.venueAddress || 'Venue TBD' },
            priority: d.priority,
            minAttendanceMinutes: d.minAttendanceMinutes,
            requirement: d.requirement,
          })),
        }),
      });
      await qc.invalidateQueries({ queryKey: ['events'] });
      router.push('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Confirmation failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleManualCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/events', {
        method: 'POST',
        body: JSON.stringify({
          title: manualTitle,
          startAt: new Date(manualStart).toISOString(),
          endAt: new Date(manualEnd).toISOString(),
          venue: { address: manualVenue },
          priority: manualPriority,
          minAttendanceMinutes: 60,
          requirement: manualReq,
        }),
      });
      await qc.invalidateQueries({ queryKey: ['events'] });
      router.push('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event');
    } finally {
      setLoading(false);
    }
  }

  if (isMobile) {
    return (
      <AppShell>
        <MobileInvitationFlow />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Add Invitation or Event</h1>
          <p className="text-sm text-navy/70 dark:text-frost/70">
            Extract ceremonies from text, image, PDF, or voice—or enter details manually.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('text')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'text' ? 'bg-ink text-snow dark:bg-glacier dark:text-ink' : 'bg-white border border-glacier/30 dark:bg-ink'
            }`}
          >
            <FileText className="h-4 w-4" /> Paste Text
          </button>
          <button
            type="button"
            onClick={() => setTab('file')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'file' ? 'bg-ink text-snow dark:bg-glacier dark:text-ink' : 'bg-white border border-glacier/30 dark:bg-ink'
            }`}
          >
            <Upload className="h-4 w-4" /> Upload Image / PDF / Voice
          </button>
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'manual' ? 'bg-ink text-snow dark:bg-glacier dark:text-ink' : 'bg-white border border-glacier/30 dark:bg-ink'
            }`}
          >
            <PenLine className="h-4 w-4" /> Manual Entry
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {tab === 'text' && (
          <form onSubmit={handleExtractText} className="space-y-4 rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
            <label htmlFor="inv-text" className="block text-sm font-medium">
              Invitation Text
            </label>
            <textarea
              id="inv-text"
              rows={6}
              required
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste wedding, festival, or party invitation text here..."
              className="w-full rounded-xl border border-glacier/40 bg-snow p-3 text-sm dark:bg-[#071320]"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow hover:bg-navy dark:bg-glacier dark:text-ink"
            >
              {loading ? 'Extracting...' : 'Extract Event Drafts'}
            </button>
          </form>
        )}

        {tab === 'file' && (
          <form onSubmit={handleExtractFile} className="space-y-4 rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
            <label htmlFor="inv-file" className="block text-sm font-medium">
              Upload Invitation (Image, PDF, or Audio)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="inv-file"
                type="file"
                accept="image/*,.pdf,audio/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="text-sm"
              />
              <Mic className="h-4 w-4 text-glacier" />
            </div>
            <button
              type="submit"
              disabled={!file || loading}
              className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow disabled:opacity-50 dark:bg-glacier dark:text-ink"
            >
              {loading ? 'Uploading & Extracting...' : 'Upload & Extract'}
            </button>
          </form>
        )}

        {tab === 'manual' && (
          <form onSubmit={handleManualCreate} className="space-y-4 rounded-panel border border-glacier/25 bg-white p-6 dark:bg-ink">
            <div>
              <label htmlFor="m-title" className="block text-sm font-medium">Event Title</label>
              <input
                id="m-title"
                required
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-start" className="block text-sm font-medium">Start</label>
                <input
                  id="m-start"
                  type="datetime-local"
                  required
                  value={manualStart}
                  onChange={(e) => setManualStart(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
                />
              </div>
              <div>
                <label htmlFor="m-end" className="block text-sm font-medium">End</label>
                <input
                  id="m-end"
                  type="datetime-local"
                  required
                  value={manualEnd}
                  onChange={(e) => setManualEnd(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="m-venue" className="block text-sm font-medium">Venue Address</label>
              <input
                id="m-venue"
                required
                value={manualVenue}
                onChange={(e) => setManualVenue(e.target.value)}
                className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-prio" className="block text-sm font-medium">Priority (1 = Highest)</label>
                <input
                  id="m-prio"
                  type="number"
                  min={1}
                  max={5}
                  value={manualPriority}
                  onChange={(e) => setManualPriority(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
                />
              </div>
              <div>
                <label htmlFor="m-req" className="block text-sm font-medium">Requirement</label>
                <select
                  id="m-req"
                  value={manualReq}
                  onChange={(e) => setManualReq(e.target.value as 'MUST_ATTEND' | 'OPTIONAL')}
                  className="mt-1 w-full rounded-xl border border-glacier/40 bg-snow px-3 py-2 text-sm dark:bg-[#071320]"
                >
                  <option value="MUST_ATTEND">Must Attend</option>
                  <option value="OPTIONAL">Optional</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
            >
              {loading ? 'Saving...' : 'Save Event'}
            </button>
          </form>
        )}

        {/* Review & Confirm Extracted Drafts */}
        {drafts.length > 0 && (
          <section className="space-y-4 rounded-panel border border-glacier/40 bg-white p-6 shadow-sm dark:bg-ink">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Review Extracted Ceremonies</h2>
              <span className="text-xs font-medium text-navy/70 dark:text-frost/70">
                {drafts.length} candidate(s)
              </span>
            </div>

            {drafts.map((d, idx) => (
              <div key={d.candidateId} className="space-y-3 rounded-card border border-glacier/25 bg-snow/60 p-4 dark:bg-[#071320]/60">
                {(d.missingFields.length > 0 || d.uncertainFields.length > 0) && (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      Please verify: {[...d.missingFields, ...d.uncertainFields].join(', ')}
                    </span>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={d.title}
                    onChange={(e) => {
                      const next = [...drafts];
                      next[idx].title = e.target.value;
                      setDrafts(next);
                    }}
                    aria-label="Ceremony title"
                    className="rounded-xl border border-glacier/35 bg-white px-3 py-2 text-sm dark:bg-ink"
                  />
                  <input
                    value={d.venueAddress}
                    placeholder="Venue address (required)"
                    onChange={(e) => {
                      const next = [...drafts];
                      next[idx].venueAddress = e.target.value;
                      setDrafts(next);
                    }}
                    aria-label="Venue address"
                    className="rounded-xl border border-glacier/35 bg-white px-3 py-2 text-sm dark:bg-ink"
                  />
                  <input
                    type="datetime-local"
                    value={d.startAtLocal}
                    onChange={(e) => {
                      const next = [...drafts];
                      next[idx].startAtLocal = e.target.value;
                      setDrafts(next);
                    }}
                    aria-label="Start time"
                    className="rounded-xl border border-glacier/35 bg-white px-3 py-2 text-sm dark:bg-ink"
                  />
                  <input
                    type="datetime-local"
                    value={d.endAtLocal}
                    onChange={(e) => {
                      const next = [...drafts];
                      next[idx].endAtLocal = e.target.value;
                      setDrafts(next);
                    }}
                    aria-label="End time"
                    className="rounded-xl border border-glacier/35 bg-white px-3 py-2 text-sm dark:bg-ink"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleConfirmDrafts}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow hover:bg-navy dark:bg-glacier dark:text-ink"
            >
              <CheckCircle2 className="h-4 w-4" />
              {loading ? 'Confirming...' : 'Confirm & Save Events'}
            </button>
          </section>
        )}
      </div>
    </AppShell>
  );
}
