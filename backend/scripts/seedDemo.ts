import crypto from 'node:crypto';

const BASE_URL = process.env.SEED_BASE_URL || 'http://localhost:4000/api/v1';
const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || 'demo@festisync.app';
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'DemoFestiSync2027!';
const DEMO_NAME = process.env.DEMO_USER_NAME || 'Demo User';

const ORIGIN = {
  address: 'San Francisco, CA',
  lat: 37.7749,
  lng: -122.4194,
  label: 'San Francisco, CA',
};

async function req(path: string, body: unknown, method = 'POST', token?: string): Promise<Response> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function json(res: Response) {
  try {
    return await res.json();
  } catch {
    return { _status: res.status, _text: await res.text() };
  }
}

async function authToken(): Promise<string> {
  // Try login first (idempotent: user may already exist)
  let res = await req('/auth/login', { email: DEMO_EMAIL, password: DEMO_PASSWORD });
  let data = await json(res);
  if (res.ok && data.token) {
    console.log(`[seed] logged in existing demo user ${DEMO_EMAIL}`);
    return data.token as string;
  }

  // Register fresh
  res = await req('/auth/register', {
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    name: DEMO_NAME,
    timezone: 'America/Los_Angeles',
  });
  data = await json(res);
  if (!res.ok || !data.token) {
    throw new Error(`[seed] register failed: ${res.status} ${JSON.stringify(data)}`);
  }
  console.log(`[seed] registered demo user ${DEMO_EMAIL}`);
  return data.token as string;
}

async function createEvent(token: string, ev: unknown) {
  const res = await req('/events', ev, 'POST', token);
  const data = await json(res);
  if (!res.ok) {
    throw new Error(`[seed] create event failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data.event as { eventId: string; title: string };
}

async function createGift(token: string, eventId: string, gift: unknown) {
  const res = await req(`/events/${eventId}/gifts`, gift, 'POST', token);
  const data = await json(res);
  if (!res.ok) {
    throw new Error(`[seed] create gift failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data.gift;
}

async function createTask(token: string, eventId: string, task: unknown) {
  const res = await req(`/events/${eventId}/tasks`, task, 'POST', token);
  const data = await json(res);
  if (!res.ok) {
    throw new Error(`[seed] create task failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data.task;
}

async function createReminder(token: string, reminder: unknown) {
  const res = await req('/reminders', reminder, 'POST', token);
  const data = await json(res);
  if (!res.ok) {
    throw new Error(`[seed] create reminder failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data.reminder;
}

async function optimize(token: string, eventIds: string[]) {
  const res = await req(
    '/planner/optimize',
    { origin: ORIGIN, eventIds, strategy: 'MAX_ATTENDANCE', bufferMinutes: 15 },
    'POST',
    token
  );
  const data = await json(res);
  if (!res.ok) {
    throw new Error(`[seed] planner optimize failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data.plan;
}

const now = new Date();
const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}Z`;

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function addHours(d: Date, n: number) {
  const r = new Date(d);
  r.setHours(r.getHours() + n);
  return r;
}

const D0 = addDays(new Date(Date.UTC(2027, 0, 10)), 0); // 2027-01-10
const D1 = addDays(new Date(Date.UTC(2027, 0, 11)), 0); // 2027-01-11

const events = [
  {
    title: 'Haldi Ceremony',
    description: 'Turmeric ceremony for the bride at the family home.',
    category: 'Ceremony',
    startAt: fmt(addHours(D0, 10)), // 10:00
    endAt: fmt(addHours(D0, 12)), // 12:00
    venue: { address: '123 Mission Street, San Francisco, CA', ...ORIGIN },
    priority: 1,
    minAttendanceMinutes: 90,
    requirement: 'MUST_ATTEND' as const,
  },
  {
    title: 'Sangeet Night',
    description: 'Musical and dance celebration with both families.',
    category: 'Ceremony',
    startAt: fmt(addHours(D0, 11)), // 11:00 — overlaps Haldi 11-12
    endAt: fmt(new Date(addHours(D0, 11).getTime() + 90 * 60_000)), // 12:30
    venue: { address: '456 Market Street, San Francisco, CA', ...ORIGIN },
    priority: 2,
    minAttendanceMinutes: 60,
    requirement: 'MUST_ATTEND' as const,
  },
  {
    title: 'Wedding Ceremony',
    description: 'Main wedding ceremony under the mandap.',
    category: 'Ceremony',
    startAt: fmt(addHours(D1, 16)), // 16:00
    endAt: fmt(addHours(D1, 19)), // 19:00
    venue: { address: '789 Geary Boulevard, San Francisco, CA', ...ORIGIN },
    priority: 1,
    minAttendanceMinutes: 120,
    requirement: 'MUST_ATTEND' as const,
  },
  {
    title: 'Wedding Reception',
    description: 'Dinner reception and celebration.',
    category: 'Reception',
    startAt: fmt(addHours(D1, 18)), // 18:00 — overlaps Wedding 18-19
    endAt: fmt(addHours(D1, 20)), // 20:00
    venue: { address: '321 Valencia Street, San Francisco, CA', ...ORIGIN },
    priority: 2,
    minAttendanceMinutes: 120,
    requirement: 'MUST_ATTEND' as const,
  },
];

async function main() {
  const token = await authToken();

  const created = [];
  for (const ev of events) {
    const createdEv = await createEvent(token, ev);
    created.push(createdEv);
    console.log(`[seed] created event "${createdEv.title}" (${createdEv.eventId})`);
  }

  const eventIds = created.map((e) => e.eventId);

  // Gifts: shortlisted per event
  const giftTemplates = {
    'Haldi Ceremony': [
      { name: 'Brass & Copper Pooja Thali Set', recipient: 'Bride', budget: 65 },
      { name: 'Handwoven Silk Saree', recipient: 'Bride', budget: 180 },
      { name: 'Organic Turmeric & Flower Hamper', recipient: 'Couple', budget: 45 },
    ],
    'Sangeet Night': [
      { name: 'Portable Bluetooth Speaker', recipient: 'Couple', budget: 90 },
      { name: 'Custom Song Lyrics Frame', recipient: 'Couple', budget: 55 },
    ],
    'Wedding Ceremony': [
      { name: 'Diamond Stud Earrings', recipient: 'Bride', budget: 450 },
      { name: 'Luxury Bedding Set', recipient: 'Couple', budget: 120 },
    ],
    'Wedding Reception': [
      { name: 'Dinnerware Set for 8', recipient: 'Couple', budget: 150 },
      { name: 'Champagne Flutes & Bottle', recipient: 'Couple', budget: 80 },
    ],
  };

  const eventByTitle = new Map(events.map((e) => [e.title, e]));

  for (const ev of created) {
    const templates = (giftTemplates as Record<string, Array<{ name: string; recipient: string; budget: number }>>)[ev.title] || [];
    const eventStart = new Date(eventByTitle.get(ev.title)!.startAt);
    const deliveryDeadline = fmt(addDays(eventStart, -3));
    for (const g of templates) {
      await createGift(token, ev.eventId, {
        name: g.name,
        recipient: g.recipient,
        budget: g.budget,
        estimatedRange: `$${g.budget * 0.8} – $${g.budget * 1.2}`,
        notes: `Shortlisted for ${ev.title}`,
        purchaseStatus: 'SELECTED',
        deliveryDeadline,
      });
    }
    console.log(`[seed] created ${templates.length} gift(s) for "${ev.title}"`);
  }

  // Preparation tasks per event
  const taskTemplates = {
    'Haldi Ceremony': ['Buy turmeric & flowers', 'Confirm venue decoration', 'Finalize guest list'],
    'Sangeet Night': ['Book DJ & sound system', 'Rehearse dance performance', 'Order sangeet outfits'],
    'Wedding Ceremony': ['Confirm mandap booking', 'Finalize catering menu', 'Book wedding photographer'],
    'Wedding Reception': ['Confirm banquet hall', 'Finalize reception menu', 'Arrange guest transport'],
  };

  for (const ev of created) {
    const src = events.find((e) => e.title === ev.title)!;
    const templates = (taskTemplates as Record<string, string[]>)[ev.title] || [];
    let idx = 0;
    for (const t of templates) {
      const due = addDays(new Date(src.startAt), 0);
      due.setHours(due.getHours() - 4 - idx);
      await createTask(token, ev.eventId, {
        title: t,
        dueAt: fmt(due),
        status: 'TODO',
        budget: 50 + idx * 25,
      });
      idx++;
    }
    console.log(`[seed] created ${templates.length} task(s) for "${ev.title}"`);
  }

  // Reminders tied to events (travel-aware departure)
  for (const ev of created) {
    const src = events.find((e) => e.title === ev.title)!;
    const start = new Date(src.startAt);
    const depart = new Date(start.getTime() - 45 * 60000); // 45 min before
    await createReminder(token, {
      eventId: ev.eventId,
      title: `Depart for ${ev.title}`,
      scheduledAt: fmt(depart),
    });
  }
  console.log('[seed] created departure reminders for all events');

  // Planner optimize -> should surface conflicts
  const plan = await optimize(token, eventIds);
  const skipped = plan.items.filter((i) => !i.included);
  console.log('[seed] planner optimize complete:');
  console.log(`    attended=${plan.attendedCount} conflicts=${plan.conflicts.length} totalTravel=${plan.totalTravelMinutes}min estimate=${plan.routeIsEstimate}`);
  for (const c of plan.conflicts) console.log(`    CONFLICT: ${c}`);

  console.log(`\n[seed] DEMO credentials: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`[seed] BASE_URL: ${BASE_URL}`);
  console.log('[seed] done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
