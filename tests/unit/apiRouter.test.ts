import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ApiRouter } from '../../backend/src/router';
import { getConfig } from '../../backend/src/config';
import { LocalJsonDataStore } from '../../backend/src/store/dataStore';
import { AuthAdapter } from '../../backend/src/adapters/authAdapter';
import { StorageAdapter } from '../../backend/src/adapters/storageAdapter';
import { AiAdapter } from '../../backend/src/adapters/aiAdapter';
import { LocationAdapter } from '../../backend/src/adapters/locationAdapter';
import { SchedulerAdapter } from '../../backend/src/adapters/schedulerAdapter';

function createTestRouter() {
  const tmpFile = path.join(process.cwd(), '.local-data', `api-test-${Date.now()}-${Math.random()}.json`);
  const config = getConfig();
  const store = new LocalJsonDataStore(tmpFile);
  const router = new ApiRouter(
    store,
    new AuthAdapter(config),
    new StorageAdapter(config),
    new AiAdapter(config),
    new LocationAdapter(config),
    new SchedulerAdapter(config)
  );
  return {
    router,
    cleanup: () => {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    },
  };
}

describe('ApiRouter integration', () => {
  it('rejects unauthenticated requests and enforces user ownership', async () => {
    const { router, cleanup } = createTestRouter();
    try {
      const unauth = await router.handle({
        method: 'GET',
        path: '/api/v1/events',
        query: {},
        headers: {},
        body: undefined,
      });
      expect(unauth.status).toBe(401);

      const regA = await router.handle({
        method: 'POST',
        path: '/api/v1/auth/register',
        query: {},
        headers: {},
        body: { email: 'a@test.com', password: 'password123', name: 'User A' },
      });
      const tokenA = (regA.body as { token: string }).token;

      const regB = await router.handle({
        method: 'POST',
        path: '/api/v1/auth/register',
        query: {},
        headers: {},
        body: { email: 'b@test.com', password: 'password123', name: 'User B' },
      });
      const tokenB = (regB.body as { token: string }).token;

      const created = await router.handle({
        method: 'POST',
        path: '/api/v1/events',
        query: {},
        headers: { authorization: `Bearer ${tokenA}` },
        body: {
          title: 'Private Event',
          startAt: '2026-12-20T18:00:00.000Z',
          endAt: '2026-12-20T20:00:00.000Z',
          venue: { address: '100 Main St' },
        },
      });
      expect(created.status).toBe(201);
      const eventId = (created.body as { event: { eventId: string } }).event.eventId;

      const forbiddenRead = await router.handle({
        method: 'GET',
        path: `/api/v1/events/${eventId}`,
        query: {},
        headers: { authorization: `Bearer ${tokenB}` },
        body: undefined,
      });
      expect(forbiddenRead.status).toBe(404);
    } finally {
      cleanup();
    }
  });

  it('supports gift lifecycle and reminder versioning/snooze', async () => {
    const { router, cleanup } = createTestRouter();
    try {
      const reg = await router.handle({
        method: 'POST',
        path: '/api/v1/auth/register',
        query: {},
        headers: {},
        body: { email: 'c@test.com', password: 'password123' },
      });
      const token = (reg.body as { token: string }).token;
      const auth = { authorization: `Bearer ${token}` };

      const evRes = await router.handle({
        method: 'POST',
        path: '/api/v1/events',
        query: {},
        headers: auth,
        body: {
          title: 'Sangeet Night',
          startAt: '2026-12-22T18:00:00.000Z',
          endAt: '2026-12-22T22:00:00.000Z',
          venue: { address: 'Grand Hall' },
        },
      });
      const eventId = (evRes.body as { event: { eventId: string } }).event.eventId;

      const giftRes = await router.handle({
        method: 'POST',
        path: `/api/v1/events/${eventId}/gifts`,
        query: {},
        headers: auth,
        body: { name: 'Tea Hamper', budget: 60, purchaseStatus: 'SELECTED' },
      });
      expect(giftRes.status).toBe(201);
      const giftId = (giftRes.body as { gift: { giftId: string } }).gift.giftId;

      const patchGift = await router.handle({
        method: 'PATCH',
        path: `/api/v1/gifts/${giftId}`,
        query: {},
        headers: auth,
        body: { purchaseStatus: 'ORDERED' },
      });
      expect(patchGift.status).toBe(200);
      expect((patchGift.body as { gift: { purchaseStatus: string } }).gift.purchaseStatus).toBe('ORDERED');

      const remRes = await router.handle({
        method: 'POST',
        path: '/api/v1/reminders',
        query: {},
        headers: auth,
        body: { eventId, title: 'Leave now', scheduledAt: '2026-12-22T17:00:00.000Z' },
      });
      expect(remRes.status).toBe(201);
      const remId = (remRes.body as { reminder: { reminderId: string; version: number } }).reminder.reminderId;

      const snoozeRes = await router.handle({
        method: 'POST',
        path: `/api/v1/reminders/${remId}/snooze`,
        query: {},
        headers: auth,
        body: { snoozeMinutes: 15 },
      });
      expect(snoozeRes.status).toBe(200);
      expect((snoozeRes.body as { reminder: { version: number; status: string } }).reminder.version).toBe(2);
      expect((snoozeRes.body as { reminder: { version: number; status: string } }).reminder.status).toBe('SNOOZED');
    } finally {
      cleanup();
    }
  });
});
