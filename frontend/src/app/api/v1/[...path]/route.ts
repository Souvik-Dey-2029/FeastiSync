import { NextRequest, NextResponse } from 'next/server';
import { getConfig } from '@festisync/backend/src/config';
import { LocalJsonDataStore } from '@festisync/backend/src/store/dataStore';
import { DynamoDbDataStore } from '@festisync/backend/src/store/dynamoDataStore';
import { AuthAdapter } from '@festisync/backend/src/adapters/authAdapter';
import { StorageAdapter } from '@festisync/backend/src/adapters/storageAdapter';
import { AiAdapter } from '@festisync/backend/src/adapters/aiAdapter';
import { LocationAdapter } from '@festisync/backend/src/adapters/locationAdapter';
import { SchedulerAdapter } from '@festisync/backend/src/adapters/schedulerAdapter';
import { ApiRouter } from '@festisync/backend/src/router';

let cachedRouter: ApiRouter | null = null;

function getRouter(): ApiRouter {
  if (cachedRouter) return cachedRouter;
  const config = getConfig();
  const store =
    config.mode === 'aws'
      ? new DynamoDbDataStore(config)
      : new LocalJsonDataStore(process.env.VERCEL ? '/tmp/festisync-db.json' : undefined);

  cachedRouter = new ApiRouter(
    store,
    new AuthAdapter(config),
    new StorageAdapter(config),
    new AiAdapter(config),
    new LocationAdapter(config),
    new SchedulerAdapter(config)
  );
  return cachedRouter;
}

async function handleRequest(req: NextRequest) {
  const router = getRouter();
  const url = new URL(req.url);
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  const headers: Record<string, string | undefined> = {};
  req.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  let rawBody: Buffer | undefined;
  let body: unknown = undefined;

  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
    const arrayBuffer = await req.arrayBuffer();
    if (arrayBuffer.byteLength > 0) {
      rawBody = Buffer.from(arrayBuffer);
      const contentType = headers['content-type'] || '';
      if (contentType.includes('application/json')) {
        try {
          body = JSON.parse(rawBody.toString('utf8'));
        } catch {
          return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
        }
      } else {
        body = rawBody;
      }
    }
  }

  const response = await router.handle({
    method: req.method,
    path: url.pathname,
    query,
    headers,
    body,
    rawBody,
  });

  return NextResponse.json(response.body, { status: response.status });
}

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  return handleRequest(req);
}
export async function POST(req: NextRequest) {
  return handleRequest(req);
}
export async function PUT(req: NextRequest) {
  return handleRequest(req);
}
export async function PATCH(req: NextRequest) {
  return handleRequest(req);
}
export async function DELETE(req: NextRequest) {
  return handleRequest(req);
}
export async function OPTIONS() {
  return new NextResponse(null, { status: 204 });
}
