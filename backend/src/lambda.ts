import { getConfig } from './config';
import { LocalJsonDataStore } from './store/dataStore';
import { DynamoDbDataStore } from './store/dynamoDataStore';
import { AuthAdapter } from './adapters/authAdapter';
import { StorageAdapter } from './adapters/storageAdapter';
import { AiAdapter } from './adapters/aiAdapter';
import { LocationAdapter } from './adapters/locationAdapter';
import { SchedulerAdapter } from './adapters/schedulerAdapter';
import { ApiRouter } from './router';

const config = getConfig();
const store =
  config.mode === 'aws' ? new DynamoDbDataStore(config) : new LocalJsonDataStore('/tmp/festisync-db.json');
const router = new ApiRouter(
  store,
  new AuthAdapter(config),
  new StorageAdapter(config),
  new AiAdapter(config),
  new LocationAdapter(config),
  new SchedulerAdapter(config)
);

export async function handler(event: {
  requestContext?: { http?: { method?: string; path?: string } };
  rawPath?: string;
  queryStringParameters?: Record<string, string>;
  headers?: Record<string, string | undefined>;
  body?: string;
}) {
  const method = event.requestContext?.http?.method || 'GET';
  const path = event.rawPath || event.requestContext?.http?.path || '/';
  let parsedBody: unknown = undefined;
  if (event.body) {
    try {
      parsedBody = JSON.parse(event.body);
    } catch {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
    }
  }

  const res = await router.handle({
    method,
    path,
    query: event.queryStringParameters || {},
    headers: event.headers || {},
    body: parsedBody,
  });

  return {
    statusCode: res.status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(res.body),
  };
}
