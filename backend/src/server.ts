import http from 'node:http';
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
const store = config.mode === 'aws' ? new DynamoDbDataStore(config) : new LocalJsonDataStore();
const router = new ApiRouter(
  store,
  new AuthAdapter(config),
  new StorageAdapter(config),
  new AiAdapter(config),
  new LocationAdapter(config),
  new SchedulerAdapter(config)
);

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${config.port}`);
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(chunk as Buffer);
  }
  const rawBody = Buffer.concat(chunks);
  let body: unknown = undefined;
  if (rawBody.length > 0 && req.headers['content-type']?.includes('application/json')) {
    try {
      body = JSON.parse(rawBody.toString('utf8'));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      return;
    }
  }

  const query: Record<string, string> = {};
  url.searchParams.forEach((v, k) => {
    query[k] = v;
  });

  const result = await router.handle({
    method: req.method || 'GET',
    path: url.pathname,
    query,
    headers: req.headers as Record<string, string | undefined>,
    body,
    rawBody,
  });

  res.writeHead(result.status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(result.body));
});

server.listen(config.port, () => {
  console.log(`[FestiSync API] running in ${config.mode} mode on http://localhost:${config.port}`);
});
