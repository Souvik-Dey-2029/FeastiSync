import { describe, it, expect } from 'vitest';
import { DynamoDbDataStore } from '../../backend/src/store/dynamoDataStore';
import { getConfig } from '../../backend/src/config';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

describe('DynamoDbDataStore', () => {
  it('enforces user partition keys and round-trips events', async () => {
    const items = new Map<string, Record<string, unknown>>();
    const mockDoc = {
      send: async (cmd: { input?: Record<string, unknown>; constructor?: { name?: string } }) => {
        const name = cmd.constructor?.name;
        if (name === 'PutCommand' && cmd.input?.Item) {
          const item = cmd.input.Item as { pk: string; sk: string };
          items.set(`${item.pk}|${item.sk}`, item);
          return {};
        }
        if (name === 'GetCommand' && cmd.input?.Key) {
          const key = cmd.input.Key as { pk: string; sk: string };
          return { Item: items.get(`${key.pk}|${key.sk}`) };
        }
        if (name === 'QueryCommand' && cmd.input?.ExpressionAttributeValues) {
          const vals = cmd.input.ExpressionAttributeValues as { ':pk': string; ':prefix': string };
          const matched = Array.from(items.values()).filter(
            (i) => i.pk === vals[':pk'] && String(i.sk).startsWith(vals[':prefix'])
          );
          return { Items: matched };
        }
        return {};
      },
    } as unknown as DynamoDBDocumentClient;

    const store = new DynamoDbDataStore(getConfig(), mockDoc);
    await store.saveEvent({
      eventId: 'ev-1',
      userId: 'user-a',
      title: 'Winter Gala',
      startAt: '2026-12-20T18:00:00Z',
      endAt: '2026-12-20T21:00:00Z',
      venue: { address: '100 Frost St' },
      priority: 1,
      minAttendanceMinutes: 60,
      requirement: 'MUST_ATTEND',
      status: 'CONFIRMED',
      createdAt: '2026-12-13T00:00:00Z',
      updatedAt: '2026-12-13T00:00:00Z',
    });

    const foundA = await store.getEvent('user-a', 'ev-1');
    const foundB = await store.getEvent('user-b', 'ev-1');
    expect(foundA?.title).toBe('Winter Gala');
    expect(foundB).toBeNull();
  });
});
