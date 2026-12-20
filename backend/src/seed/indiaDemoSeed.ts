import { DataStore } from '../store/dataStore';
import { AuthAdapter } from '../adapters/authAdapter';
import {
  Event,
  Gift,
  PreparationTask,
  Reminder,
  Conversation,
  Message,
} from '@festisync/shared';

export const DEMO_EMAIL = 'demo@festisync.app';
export const DEMO_PASSWORD = 'DemoFestiSync2027!';
export const DEMO_USER_ID = 'demo-user-ananya-kolkata';

export const KOLKATA_ORIGIN = {
  address: 'Salt Lake, Sector V, Kolkata, West Bengal 700091',
  lat: 22.5726,
  lng: 88.4339,
  label: 'Salt Lake Sector V, Kolkata',
};

function isoDaysFromNow(days: number, hourIst: number, minute = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  // IST is UTC+5:30
  const utcMinutes = hourIst * 60 + minute - 330;
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCMinutes(utcMinutes);
  return d.toISOString();
}

export async function seedIndiaDemoData(
  store: DataStore,
  auth: AuthAdapter,
  forceReset = false
): Promise<{ userId: string; seeded: boolean }> {
  const existing = await store.getUserByEmail(DEMO_EMAIL);
  if (existing && !forceReset) {
    const events = await store.listEvents(existing.userId);
    if (events.length > 0) {
      return { userId: existing.userId, seeded: false };
    }
  }

  const userId = existing?.userId || DEMO_USER_ID;

  if (!existing) {
    await store.saveUser({
      userId,
      email: DEMO_EMAIL,
      name: 'Ananya Chatterjee',
      passwordHash: auth.hashPassword(DEMO_PASSWORD),
      timezone: 'Asia/Kolkata',
      defaultBufferMinutes: 20,
      defaultLocation: KOLKATA_ORIGIN,
      notificationPreferences: {
        inApp: true,
        webPush: true,
        email: true,
        quietHoursStart: '23:00',
        quietHoursEnd: '07:00',
      },
      createdAt: new Date().toISOString(),
    } as Parameters<DataStore['saveUser']>[0]);
  }

  const now = new Date().toISOString();

  const events: Event[] = [
    {
      eventId: 'demo-evt-wedding-biye',
      userId,
      title: 'Sen–Mukherjee Bengali Wedding (Biye)',
      description: 'Traditional Bengali wedding ceremony, Shubho Drishti, Mala Badal, and Sindoor Daan.',
      category: 'WEDDING',
      startAt: isoDaysFromNow(3, 19, 0),
      endAt: isoDaysFromNow(3, 23, 30),
      venue: {
        address: 'ITC Royal Bengal, 1 JBS Haldane Ave, Tangra, Kolkata, West Bengal 700046',
        lat: 22.5448,
        lng: 88.3976,
        label: 'ITC Royal Bengal, Tangra',
      },
      priority: 1,
      minAttendanceMinutes: 120,
      requirement: 'MUST_ATTEND',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-sangeet-conflict',
      userId,
      title: 'Rohan & Priya Sangeet & Cocktail Night',
      description: 'High-energy Sangeet performances and dinner — overlaps with Biye evening.',
      category: 'CEREMONY',
      startAt: isoDaysFromNow(3, 20, 0),
      endAt: isoDaysFromNow(3, 23, 0),
      venue: {
        address: 'Taj Bengal, 34B Belvedere Rd, Alipore, Kolkata, West Bengal 700027',
        lat: 22.5364,
        lng: 88.3326,
        label: 'Taj Bengal, Alipore',
      },
      priority: 2,
      minAttendanceMinutes: 90,
      requirement: 'OPTIONAL',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-haldi-mehendi',
      userId,
      title: 'Gaye Holud & Mehendi Morning',
      description: 'Morning turmeric ceremony, folk music, and traditional Bengali lunch.',
      category: 'CEREMONY',
      startAt: isoDaysFromNow(2, 10, 0),
      endAt: isoDaysFromNow(2, 14, 0),
      venue: {
        address: 'Eco Park, Major Arterial Rd, New Town, Kolkata, West Bengal 700156',
        lat: 22.5993,
        lng: 88.4673,
        label: 'Eco Park, New Town',
      },
      priority: 1,
      minAttendanceMinutes: 90,
      requirement: 'MUST_ATTEND',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-haldia-reception',
      userId,
      title: 'Bou Bhat & Grand Reception (Haldia)',
      description: 'Evening reception hosted by the groom’s family in Haldia.',
      category: 'WEDDING',
      startAt: isoDaysFromNow(5, 18, 30),
      endAt: isoDaysFromNow(5, 22, 30),
      venue: {
        address: 'Haldia Township Club, Durgachak, Haldia, West Bengal 721607',
        lat: 22.0667,
        lng: 88.0698,
        label: 'Haldia Township Club',
      },
      priority: 1,
      minAttendanceMinutes: 120,
      requirement: 'MUST_ATTEND',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-durga-puja',
      userId,
      title: 'Salt Lake BJ Block Durga Puja Ashtami Anjali',
      description: 'Pushpanjali at 9:30 AM followed by community Bhog Prasad.',
      category: 'FESTIVAL',
      startAt: isoDaysFromNow(7, 9, 0),
      endAt: isoDaysFromNow(7, 13, 30),
      venue: {
        address: 'BJ Block Community Pandal, Salt Lake, Kolkata, West Bengal 700091',
        lat: 22.5867,
        lng: 88.4171,
        label: 'BJ Block Pandal, Salt Lake',
      },
      priority: 1,
      minAttendanceMinutes: 90,
      requirement: 'MUST_ATTEND',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-diwali-dinner',
      userId,
      title: 'Diwali Taash & Family Dinner',
      description: 'Evening diya lighting, sweets exchange, and family dinner in Ballygunge.',
      category: 'FESTIVAL',
      startAt: isoDaysFromNow(10, 19, 30),
      endAt: isoDaysFromNow(10, 23, 0),
      venue: {
        address: '24 Ballygunge Place, Ballygunge, Kolkata, West Bengal 700019',
        lat: 22.5245,
        lng: 88.3665,
        label: 'Ballygunge Place, Kolkata',
      },
      priority: 2,
      minAttendanceMinutes: 90,
      requirement: 'OPTIONAL',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-tech-summit',
      userId,
      title: 'Kolkata Tech & AI Summit 2026',
      description: 'Keynote, product showcase, and networking dinner.',
      category: 'CORPORATE',
      startAt: isoDaysFromNow(12, 10, 0),
      endAt: isoDaysFromNow(12, 17, 0),
      venue: {
        address: 'Biswa Bangla Convention Centre, New Town, Kolkata, West Bengal 700156',
        lat: 22.5809,
        lng: 88.4633,
        label: 'Biswa Bangla Convention Centre',
      },
      priority: 3,
      minAttendanceMinutes: 120,
      requirement: 'OPTIONAL',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
    {
      eventId: 'demo-evt-anniversary-past',
      userId,
      title: "Dada's 60th Birthday & Anniversary",
      description: 'Completed family celebration at 6 Ballygunge Place.',
      category: 'FAMILY',
      startAt: isoDaysFromNow(-4, 19, 0),
      endAt: isoDaysFromNow(-4, 22, 0),
      venue: {
        address: '6 Ballygunge Place, Kolkata, West Bengal 700019',
        lat: 22.5262,
        lng: 88.3652,
        label: '6 Ballygunge Place',
      },
      priority: 1,
      minAttendanceMinutes: 120,
      requirement: 'MUST_ATTEND',
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const ev of events) {
    await store.saveEvent(ev);
  }

  const gifts: Gift[] = [
    {
      giftId: 'demo-gift-kanjeevaram',
      eventId: 'demo-evt-wedding-biye',
      userId,
      name: 'Bishnupuri Silk Saree & Silver Coin',
      recipient: 'Rupsa Sen (Bride)',
      budget: 8500,
      estimatedRange: '₹8,000 – ₹9,500',
      notes: 'Traditional Bengali wedding gift; wrap in ivory & gold.',
      purchaseStatus: 'READY',
      createdAt: now,
      updatedAt: now,
    },
    {
      giftId: 'demo-gift-silver-thali',
      eventId: 'demo-evt-haldia-reception',
      userId,
      name: 'Engraved Silver Puja Thali Set',
      recipient: 'Sen–Mukherjee Family',
      budget: 6200,
      estimatedRange: '₹5,800 – ₹6,500',
      notes: 'For the Haldia Bou Bhat reception.',
      purchaseStatus: 'SELECTED',
      createdAt: now,
      updatedAt: now,
    },
    {
      giftId: 'demo-gift-diwali-hamper',
      eventId: 'demo-evt-diwali-dinner',
      userId,
      name: 'Darjeeling First Flush Tea & Brass Diya Hamper',
      recipient: 'Chatterjee Household',
      budget: 2400,
      estimatedRange: '₹2,000 – ₹2,800',
      notes: 'Pick up from Flurys / Park Street.',
      purchaseStatus: 'SELECTED',
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const g of gifts) {
    await store.saveGift(g);
  }

  const tasks: PreparationTask[] = [
    {
      taskId: 'demo-task-panjabi',
      eventId: 'demo-evt-wedding-biye',
      userId,
      title: 'Iron silk saree & pack matching jewellery',
      status: 'COMPLETED',
      dueAt: isoDaysFromNow(2, 18, 0),
      createdAt: now,
      updatedAt: now,
    },
    {
      taskId: 'demo-task-shagun',
      eventId: 'demo-evt-wedding-biye',
      userId,
      title: 'Prepare Shagun envelope (₹5,101) with greeting card',
      status: 'TODO',
      dueAt: isoDaysFromNow(3, 15, 0),
      budget: 5101,
      createdAt: now,
      updatedAt: now,
    },
    {
      taskId: 'demo-task-haldia-cab',
      eventId: 'demo-evt-haldia-reception',
      userId,
      title: 'Book NH-16 highway cab to Haldia Township Club',
      status: 'TODO',
      dueAt: isoDaysFromNow(4, 20, 0),
      budget: 3200,
      createdAt: now,
      updatedAt: now,
    },
    {
      taskId: 'demo-task-puja-kurta',
      eventId: 'demo-evt-durga-puja',
      userId,
      title: 'Pick up Ashtami morning white-red Tant saree',
      status: 'COMPLETED',
      dueAt: isoDaysFromNow(6, 17, 0),
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const t of tasks) {
    await store.saveTask(t);
  }

  const reminders: Reminder[] = [
    {
      reminderId: 'demo-rem-biye-depart',
      eventId: 'demo-evt-wedding-biye',
      userId,
      title: 'Depart for ITC Royal Bengal (Biye) — 6:15 PM IST',
      scheduledAt: isoDaysFromNow(3, 18, 15),
      version: 1,
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    },
    {
      reminderId: 'demo-rem-shagun-prep',
      eventId: 'demo-evt-wedding-biye',
      userId,
      title: 'Gift & Shagun Readiness Check (₹5,101)',
      scheduledAt: isoDaysFromNow(3, 14, 0),
      version: 1,
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    },
    {
      reminderId: 'demo-rem-haldi-morning',
      eventId: 'demo-evt-haldi-mehendi',
      userId,
      title: 'Gaye Holud & Mehendi at Eco Park starts in 1 hour',
      scheduledAt: isoDaysFromNow(2, 9, 0),
      version: 1,
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const r of reminders) {
    await store.saveReminder(r);
  }

  const convo: Conversation = {
    conversationId: 'demo-conv-wedding-biye',
    eventId: 'demo-evt-wedding-biye',
    userId,
    createdAt: now,
    updatedAt: now,
  };
  await store.saveConversation(convo);

  const msg1: Message = {
    messageId: 'demo-msg-1',
    conversationId: convo.conversationId,
    role: 'user',
    content: 'Suggest thoughtful Bengali wedding gifts under ₹10,000 for my cousin’s Biye in Kolkata.',
    createdAt: now,
  };
  const msg2: Message = {
    messageId: 'demo-msg-2',
    conversationId: convo.conversationId,
    role: 'assistant',
    content:
      'For a traditional Kolkata Bengali wedding under ₹10,000:\n\n1. **Bishnupuri Silk Saree + 5g Silver Coin** (~₹8,500) — timeless and culturally resonant.\n2. **Engraved Silver Puja Thali** (~₹6,200) — ideal for the new home.\n3. **Shantiniketan Leather & Terracotta Decor Set** (~₹3,500) — artisanal keepsake.',
    recommendations: [
      {
        name: 'Bishnupuri Silk Saree & Silver Coin',
        estimatedPriceRange: '₹8,000 – ₹9,500',
        suitabilityReason: 'Classic Bengali wedding keepsake',
        category: 'Traditional Apparel',
      },
      {
        name: 'Engraved Silver Puja Thali Set',
        estimatedPriceRange: '₹5,800 – ₹6,500',
        suitabilityReason: 'Auspicious home blessing gift',
        category: 'Silverware',
      },
    ],
    createdAt: now,
  };
  await store.saveMessage(msg1);
  await store.saveMessage(msg2);

  return { userId, seeded: true };
}
