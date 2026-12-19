import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { LocalJsonDataStore } from '../../backend/src/store/dataStore';
import { SchedulerAdapter } from '../../backend/src/adapters/schedulerAdapter';
import { ReminderService } from '../../backend/src/services/reminderService';
import { getConfig } from '../../backend/src/config';

describe('ReminderService', () => {
  it('suppresses reminder when linked event is cancelled', async () => {
    const tmpFile = path.join(process.cwd(), '.local-data', `test-rem-${Date.now()}.json`);
    const store = new LocalJsonDataStore(tmpFile);
    const service = new ReminderService(store, new SchedulerAdapter(getConfig()));

    await store.saveEvent({
      eventId: 'ev1',
      userId: 'u1',
      title: 'Cancelled Gala',
      startAt: '2026-12-20T18:00:00Z',
      endAt: '2026-12-20T21:00:00Z',
      venue: { address: '123 Main St' },
      priority: 2,
      minAttendanceMinutes: 60,
      requirement: 'OPTIONAL',
      status: 'CANCELLED',
      createdAt: '2026-12-13T00:00:00Z',
      updatedAt: '2026-12-13T00:00:00Z',
    });

    await store.saveReminder({
      reminderId: 'rem1',
      userId: 'u1',
      eventId: 'ev1',
      title: 'Leave soon',
      scheduledAt: '2026-12-20T17:00:00Z',
      version: 1,
      status: 'SCHEDULED',
      createdAt: '2026-12-13T00:00:00Z',
      updatedAt: '2026-12-13T00:00:00Z',
    });

    const log = await service.processReminderDelivery('u1', 'rem1', 1);
    expect(log.result).toBe('SUPPRESSED');
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  });
});
