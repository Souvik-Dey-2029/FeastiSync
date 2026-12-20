import crypto from 'node:crypto';
import {
  ConversationMessageSchema,
  EventCreateSchema,
  EventUpdateSchema,
  ExtractionConfirmSchema,
  ExtractionFileSchema,
  ExtractionTextSchema,
  GeocodeRequestSchema,
  GiftCreateSchema,
  GiftUpdateSchema,
  PlannerOptimizeSchema,
  PresignUploadSchema,
  PushSubscribeSchema,
  ReminderCreateSchema,
  ReminderSnoozeSchema,
  ReminderUpdateSchema,
  RoutesRequestSchema,
  TaskCreateSchema,
  TaskUpdateSchema,
  UserPreferencesUpdateSchema,
  Event,
  ExtractionJob,
  Gift,
  PreparationTask,
  Reminder,
} from '@festisync/shared';
import { DataStore } from './store/dataStore';
import { AuthAdapter } from './adapters/authAdapter';
import { StorageAdapter } from './adapters/storageAdapter';
import { AiAdapter } from './adapters/aiAdapter';
import { LocationAdapter } from './adapters/locationAdapter';
import { SchedulerAdapter } from './adapters/schedulerAdapter';
import { optimizeAttendance, TravelMatrix } from './services/attendanceOptimizer';
import { ReminderService } from './services/reminderService';
import { DEMO_EMAIL, seedIndiaDemoData } from './seed/indiaDemoSeed';

export interface ApiRequest {
  method: string;
  path: string;
  query: Record<string, string>;
  headers: Record<string, string | undefined>;
  body: unknown;
  rawBody?: Buffer;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export class ApiRouter {
  private reminderService: ReminderService;

  constructor(
    private store: DataStore,
    private auth: AuthAdapter,
    private storage: StorageAdapter,
    private ai: AiAdapter,
    private location: LocationAdapter,
    private scheduler: SchedulerAdapter
  ) {
    this.reminderService = new ReminderService(store, scheduler);
  }

  async handle(req: ApiRequest): Promise<ApiResponse> {
    const cleanPath = req.path.replace(/^\/api\/v1/, '') || '/';
    const method = req.method.toUpperCase();

    if (cleanPath === '/health' && method === 'GET') {
      return { status: 200, body: { ok: true, service: 'festisync-api' } };
    }

    // Local binary upload endpoint
    const localUploadMatch = cleanPath.match(/^\/uploads\/local\/([^/]+)$/);
    if (localUploadMatch && method === 'PUT') {
      const fileId = localUploadMatch[1];
      this.storage.saveLocalFile(fileId, req.rawBody || Buffer.from(''));
      return { status: 200, body: { uploaded: true, fileId } };
    }

    // Public Auth routes (local dev adapter)
    if (cleanPath === '/auth/register' && method === 'POST') {
      return this.handleRegister(req.body);
    }
    if (cleanPath === '/auth/login' && method === 'POST') {
      return this.handleLogin(req.body);
    }

    // Protected routes
    const authHeader = req.headers['authorization'] || req.headers['Authorization'] || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    const user = await this.auth.verifyToken(token);
    if (!user) {
      return { status: 401, body: { error: 'Unauthorized' } };
    }

    const userId = user.userId;

    // Profile & Preferences
    if (cleanPath === '/auth/me' && method === 'GET') {
      const profile = await this.store.getUser(userId);
      const preferences = await this.store.getPreferences(userId);
      return { status: 200, body: { user: profile, preferences, authMode: user.authMode } };
    }
    if (cleanPath === '/profile' && method === 'PATCH') {
      return this.handleProfileUpdate(userId, req.body);
    }

    // Events & Calendar
    if (cleanPath === '/events' && method === 'GET') {
      const events = await this.store.listEvents(userId);
      return { status: 200, body: { events } };
    }
    if (cleanPath === '/events' && method === 'POST') {
      return this.handleCreateEvent(userId, req.body);
    }
    if (cleanPath === '/calendar' && method === 'GET') {
      const events = await this.store.listEvents(userId);
      return { status: 200, body: { events: events.filter((e) => e.status !== 'CANCELLED') } };
    }

    const eventIdMatch = cleanPath.match(/^\/events\/([^/]+)$/);
    if (eventIdMatch) {
      const eventId = eventIdMatch[1];
      if (method === 'GET') return this.handleGetEventDetail(userId, eventId);
      if (method === 'PATCH') return this.handleUpdateEvent(userId, eventId, req.body);
      if (method === 'DELETE') {
        const deleted = await this.store.deleteEvent(userId, eventId);
        return deleted ? { status: 200, body: { deleted: true } } : { status: 404, body: { error: 'Event not found' } };
      }
    }

    // Uploads & Extraction
    if (cleanPath === '/uploads/presign' && method === 'POST') {
      return this.handlePresign(userId, req.body);
    }
    if (cleanPath === '/extraction/text' && method === 'POST') {
      return this.handleExtractText(userId, req.body);
    }
    if (
      (cleanPath === '/extraction/image' ||
        cleanPath === '/extraction/pdf' ||
        cleanPath === '/extraction/voice') &&
      method === 'POST'
    ) {
      return this.handleExtractFile(userId, req.body);
    }

    const jobMatch = cleanPath.match(/^\/extraction\/jobs\/([^/]+)$/);
    if (jobMatch && method === 'GET') {
      const job = await this.store.getExtractionJob(userId, jobMatch[1]);
      return job ? { status: 200, body: { job } } : { status: 404, body: { error: 'Job not found' } };
    }

    const jobConfirmMatch = cleanPath.match(/^\/extraction\/jobs\/([^/]+)\/confirm$/);
    if (jobConfirmMatch && method === 'POST') {
      return this.handleConfirmExtraction(userId, jobConfirmMatch[1], req.body);
    }

    // Gift Assistant
    if (cleanPath === '/assistant/events' && method === 'GET') {
      const events = await this.store.listEvents(userId);
      return { status: 200, body: { events: events.filter((e) => e.status !== 'CANCELLED') } };
    }

    const convMatch = cleanPath.match(/^\/events\/([^/]+)\/conversation$/);
    if (convMatch && method === 'GET') {
      return this.handleGetConversation(userId, convMatch[1]);
    }

    const convMsgMatch = cleanPath.match(/^\/events\/([^/]+)\/conversation\/messages$/);
    if (convMsgMatch && method === 'POST') {
      return this.handlePostConversationMessage(userId, convMsgMatch[1], req.body);
    }

    // Preparation: Gifts & Tasks
    if (cleanPath === '/gifts' && method === 'GET') {
      const gifts = await this.store.listAllGifts(userId);
      return { status: 200, body: { gifts } };
    }
    const eventGiftsMatch = cleanPath.match(/^\/events\/([^/]+)\/gifts$/);
    if (eventGiftsMatch && method === 'POST') {
      return this.handleCreateGift(userId, eventGiftsMatch[1], req.body);
    }
    const giftMatch = cleanPath.match(/^\/gifts\/([^/]+)$/);
    if (giftMatch && method === 'PATCH') {
      return this.handleUpdateGift(userId, giftMatch[1], req.body);
    }

    if (cleanPath === '/tasks' && method === 'GET') {
      const tasks = await this.store.listAllTasks(userId);
      return { status: 200, body: { tasks } };
    }
    const eventTasksMatch = cleanPath.match(/^\/events\/([^/]+)\/tasks$/);
    if (eventTasksMatch && method === 'POST') {
      return this.handleCreateTask(userId, eventTasksMatch[1], req.body);
    }
    const taskMatch = cleanPath.match(/^\/tasks\/([^/]+)$/);
    if (taskMatch && method === 'PATCH') {
      return this.handleUpdateTask(userId, taskMatch[1], req.body);
    }

    // Location & Planner
    if (cleanPath === '/location/geocode' && method === 'POST') {
      const parsed = GeocodeRequestSchema.safeParse(req.body);
      if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
      const res = await this.location.geocode(parsed.data.address);
      return { status: 200, body: res };
    }
    if (cleanPath === '/location/routes' && method === 'POST') {
      const parsed = RoutesRequestSchema.safeParse(req.body);
      if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
      const routes = await Promise.all(
        parsed.data.destinations.map((dest) => this.location.calculateRoute(parsed.data.origin, dest))
      );
      return { status: 200, body: { routes } };
    }
    if (cleanPath === '/planner' && method === 'GET') {
      const plans = await this.store.listPlans(userId);
      return { status: 200, body: { plans } };
    }
    if (cleanPath === '/planner/optimize' && method === 'POST') {
      return this.handleOptimizePlan(userId, req.body);
    }
    const planConfirmMatch = cleanPath.match(/^\/planner\/([^/]+)\/confirm$/);
    if (planConfirmMatch && method === 'POST') {
      const plan = await this.store.getPlan(userId, planConfirmMatch[1]);
      if (!plan) return { status: 404, body: { error: 'Plan not found' } };
      const confirmed = { ...plan, status: 'CONFIRMED' as const };
      await this.store.savePlan(confirmed);
      return { status: 200, body: { plan: confirmed } };
    }

    // Reminders & Notifications
    if (cleanPath === '/reminders' && method === 'GET') {
      const reminders = await this.store.listReminders(userId);
      return { status: 200, body: { reminders } };
    }
    if (cleanPath === '/reminders' && method === 'POST') {
      return this.handleCreateReminder(userId, req.body);
    }
    const remMatch = cleanPath.match(/^\/reminders\/([^/]+)$/);
    if (remMatch) {
      if (method === 'PATCH') return this.handleUpdateReminder(userId, remMatch[1], req.body);
      if (method === 'DELETE') {
        await this.scheduler.cancelSchedule(remMatch[1]);
        const ok = await this.store.deleteReminder(userId, remMatch[1]);
        return ok ? { status: 200, body: { deleted: true } } : { status: 404, body: { error: 'Reminder not found' } };
      }
    }
    const remSnoozeMatch = cleanPath.match(/^\/reminders\/([^/]+)\/snooze$/);
    if (remSnoozeMatch && method === 'POST') {
      return this.handleSnoozeReminder(userId, remSnoozeMatch[1], req.body);
    }
    const remDeliverMatch = cleanPath.match(/^\/reminders\/([^/]+)\/deliver$/);
    if (remDeliverMatch && method === 'POST') {
      const log = await this.reminderService.processReminderDelivery(userId, remDeliverMatch[1]);
      return { status: 200, body: { log } };
    }
    if (cleanPath === '/notifications/logs' && method === 'GET') {
      const logs = await this.store.listNotificationLogs(userId);
      return { status: 200, body: { logs } };
    }
    if (cleanPath === '/push/subscribe' && method === 'POST') {
      const parsed = PushSubscribeSchema.safeParse(req.body);
      if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
      const sub = {
        subscriptionId: crypto.randomUUID(),
        userId,
        endpoint: parsed.data.endpoint,
        keys: parsed.data.keys,
        createdAt: new Date().toISOString(),
      };
      await this.store.savePushSubscription(sub);
      return { status: 201, body: { subscription: sub } };
    }

    return { status: 404, body: { error: `Route not found: ${method} ${cleanPath}` } };
  }

  private async handleRegister(body: unknown): Promise<ApiResponse> {
    const b = body as { email?: string; password?: string; name?: string; timezone?: string };
    if (!b?.email || !b?.password) {
      return { status: 400, body: { error: 'Email and password are required' } };
    }
    const existing = await this.store.getUserByEmail(b.email);
    if (existing) {
      return { status: 409, body: { error: 'Account already exists' } };
    }
    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const user = {
      userId,
      email: b.email.trim().toLowerCase(),
      name: b.name?.trim() || b.email.split('@')[0],
      timezone: b.timezone || 'UTC',
      createdAt: now,
    };
    await this.store.saveUserWithPassword({
      ...user,
      passwordHash: this.auth.hashPassword(b.password),
    });
    await this.store.savePreferences({
      userId,
      language: 'en',
      defaultOrigin: { address: 'Bistupur, Jamshedpur, Jharkhand 831001', lat: 22.8046, lng: 86.2029 },
      alertSettings: { webPushEnabled: true, emailEnabled: false, defaultLeadMinutes: 60 },
      onboardingCompleted: false,
    });
    const token = this.auth.signLocalToken(userId, user.email);
    return { status: 201, body: { token, user, authMode: 'local-dev' } };
  }

  private async handleLogin(body: unknown): Promise<ApiResponse> {
    const b = body as { email?: string; password?: string };
    if (!b?.email || !b?.password) {
      return { status: 400, body: { error: 'Email and password are required' } };
    }
    if (b.email.toLowerCase() === DEMO_EMAIL) {
      await seedIndiaDemoData(this.store, this.auth, false);
    }
    const existing = await this.store.getUserByEmail(b.email);
    if (!existing || existing.passwordHash !== this.auth.hashPassword(b.password)) {
      return { status: 401, body: { error: 'Invalid credentials' } };
    }
    const token = this.auth.signLocalToken(existing.userId, existing.email);
    const { passwordHash: _, ...user } = existing;
    return { status: 200, body: { token, user, authMode: 'local-dev' } };
  }

  private async handleProfileUpdate(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = UserPreferencesUpdateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const user = await this.store.getUser(userId);
    if (user && (parsed.data.name || parsed.data.timezone)) {
      await this.store.saveUser({
        ...user,
        name: parsed.data.name ?? user.name,
        timezone: parsed.data.timezone ?? user.timezone,
      });
    }

    const currentPrefs = (await this.store.getPreferences(userId)) || {
      userId,
      language: 'en',
      defaultOrigin: { address: 'Bistupur, Jamshedpur, Jharkhand 831001', lat: 22.8046, lng: 86.2029 },
      alertSettings: { webPushEnabled: true, emailEnabled: false, defaultLeadMinutes: 60 },
      onboardingCompleted: false,
    };

    const updatedPrefs = {
      ...currentPrefs,
      language: parsed.data.language ?? currentPrefs.language,
      defaultOrigin: parsed.data.defaultOrigin ?? currentPrefs.defaultOrigin,
      alertSettings: parsed.data.alertSettings ?? currentPrefs.alertSettings,
      onboardingCompleted: parsed.data.onboardingCompleted ?? currentPrefs.onboardingCompleted,
    };
    await this.store.savePreferences(updatedPrefs);
    return { status: 200, body: { user: await this.store.getUser(userId), preferences: updatedPrefs } };
  }

  private async handleCreateEvent(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = EventCreateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const geo =
      parsed.data.venue.lat !== undefined
        ? parsed.data.venue
        : (await this.location.geocode(parsed.data.venue.address)).location;

    const now = new Date().toISOString();
    const event: Event = {
      eventId: crypto.randomUUID(),
      userId,
      ...parsed.data,
      venue: geo,
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    };
    await this.store.saveEvent(event);
    return { status: 201, body: { event } };
  }

  private async handleGetEventDetail(userId: string, eventId: string): Promise<ApiResponse> {
    const event = await this.store.getEvent(userId, eventId);
    if (!event) return { status: 404, body: { error: 'Event not found' } };
    const gifts = await this.store.listGiftsByEvent(userId, eventId);
    const tasks = await this.store.listTasksByEvent(userId, eventId);
    const reminders = (await this.store.listReminders(userId)).filter((r) => r.eventId === eventId);
    const invitationFile = event.invitationFileId
      ? await this.store.getInvitationFile(userId, event.invitationFileId)
      : null;
    return { status: 200, body: { event, gifts, tasks, reminders, invitationFile } };
  }

  private async handleUpdateEvent(userId: string, eventId: string, body: unknown): Promise<ApiResponse> {
    const existing = await this.store.getEvent(userId, eventId);
    if (!existing) return { status: 404, body: { error: 'Event not found' } };
    const parsed = EventUpdateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const updated: Event = {
      ...existing,
      ...parsed.data,
      venue: parsed.data.venue
        ? parsed.data.venue.lat !== undefined
          ? parsed.data.venue
          : (await this.location.geocode(parsed.data.venue.address)).location
        : existing.venue,
      updatedAt: new Date().toISOString(),
    };
    await this.store.saveEvent(updated);
    return { status: 200, body: { event: updated } };
  }

  private async handlePresign(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = PresignUploadSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const fileId = crypto.randomUUID();
    const s3Key = `invitations/${userId}/${fileId}-${parsed.data.fileName}`;
    await this.store.saveInvitationFile({
      fileId,
      userId,
      s3Key,
      fileName: parsed.data.fileName,
      mediaType: parsed.data.mediaType,
      mimeType: parsed.data.mimeType,
      createdAt: new Date().toISOString(),
    });
    const presign = await this.storage.createPresignedUploadUrl(s3Key, parsed.data.mimeType, fileId);
    return { status: 200, body: { fileId, s3Key, ...presign } };
  }

  private async handleExtractText(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = ExtractionTextSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const prefs = await this.store.getUser(userId);
    const extracted = await this.ai.extractEventsFromText(parsed.data.text, prefs?.timezone || 'UTC');
    const now = new Date().toISOString();
    const fileId = crypto.randomUUID();
    await this.store.saveInvitationFile({
      fileId,
      userId,
      s3Key: `text/${fileId}`,
      fileName: parsed.data.fileName || 'Pasted Invitation.txt',
      mediaType: 'TEXT',
      mimeType: 'text/plain',
      createdAt: now,
    });
    const job: ExtractionJob = {
      jobId: crypto.randomUUID(),
      userId,
      fileId,
      status: extracted.candidates.length > 0 ? 'NEEDS_REVIEW' : 'FAILED',
      rawText: parsed.data.text,
      draftPayload: { candidates: extracted.candidates, warnings: extracted.warnings },
      createdAt: now,
      updatedAt: now,
    };
    await this.store.saveExtractionJob(job);
    return { status: 201, body: { job, source: extracted.source } };
  }

  private async handleExtractFile(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = ExtractionFileSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const file = await this.store.getInvitationFile(userId, parsed.data.fileId);
    if (!file) return { status: 404, body: { error: 'Invitation file not found' } };

    let rawText = parsed.data.rawTextHint || '';
    if (file.mediaType === 'VOICE' && !rawText) {
      const tr = await this.ai.transcribeVoiceFromS3(file.s3Key, file.mimeType);
      if (tr.error) {
        return { status: 400, body: { error: tr.error } };
      }
      rawText = tr.transcript;
    }
    if (!rawText) {
      rawText = `Celebration Invitation (${file.fileName})\nVenue: Please confirm venue address`;
    }
    const extracted = await this.ai.extractEventsFromText(rawText);
    const now = new Date().toISOString();
    const job: ExtractionJob = {
      jobId: crypto.randomUUID(),
      userId,
      fileId: file.fileId,
      status: 'NEEDS_REVIEW',
      rawText,
      draftPayload: { candidates: extracted.candidates, warnings: extracted.warnings },
      createdAt: now,
      updatedAt: now,
    };
    await this.store.saveExtractionJob(job);
    return { status: 201, body: { job, source: extracted.source } };
  }

  private async handleConfirmExtraction(userId: string, jobId: string, body: unknown): Promise<ApiResponse> {
    const job = await this.store.getExtractionJob(userId, jobId);
    if (!job) return { status: 404, body: { error: 'Extraction job not found' } };
    const parsed = ExtractionConfirmSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const now = new Date().toISOString();
    const createdEvents: Event[] = [];
    for (const c of parsed.data.candidates) {
      const geo =
        c.venue.lat !== undefined ? c.venue : (await this.location.geocode(c.venue.address)).location;
      const ev: Event = {
        eventId: crypto.randomUUID(),
        userId,
        invitationFileId: job.fileId,
        title: c.title,
        description: c.description,
        category: c.category,
        startAt: c.startAt,
        endAt: c.endAt,
        venue: geo,
        priority: c.priority,
        minAttendanceMinutes: c.minAttendanceMinutes,
        requirement: c.requirement,
        status: 'CONFIRMED',
        createdAt: now,
        updatedAt: now,
      };
      await this.store.saveEvent(ev);
      createdEvents.push(ev);
    }

    await this.store.saveExtractionJob({ ...job, status: 'CONFIRMED', updatedAt: now });
    return { status: 201, body: { events: createdEvents } };
  }

  private async handleGetConversation(userId: string, eventId: string): Promise<ApiResponse> {
    const event = await this.store.getEvent(userId, eventId);
    if (!event) return { status: 404, body: { error: 'Event not found' } };

    let conv = await this.store.getConversationByEvent(userId, eventId);
    if (!conv) {
      const now = new Date().toISOString();
      conv = { conversationId: crypto.randomUUID(), eventId, userId, createdAt: now, updatedAt: now };
      await this.store.saveConversation(conv);
      await this.store.saveMessage({
        messageId: crypto.randomUUID(),
        conversationId: conv.conversationId,
        role: 'assistant',
        content: `Hello! I'm your Gift Assistant for "${event.title}". Tell me your relationship to the host, any interests, and your target budget.`,
        createdAt: now,
      });
    }
    const messages = await this.store.listMessages(conv.conversationId);
    return { status: 200, body: { conversation: conv, messages, event } };
  }

  private async handlePostConversationMessage(
    userId: string,
    eventId: string,
    body: unknown
  ): Promise<ApiResponse> {
    const parsed = ConversationMessageSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const event = await this.store.getEvent(userId, eventId);
    if (!event) return { status: 404, body: { error: 'Event not found' } };

    let conv = await this.store.getConversationByEvent(userId, eventId);
    if (!conv) {
      const now = new Date().toISOString();
      conv = { conversationId: crypto.randomUUID(), eventId, userId, createdAt: now, updatedAt: now };
      await this.store.saveConversation(conv);
    }

    const history = await this.store.listMessages(conv.conversationId);
    const userMsg = {
      messageId: crypto.randomUUID(),
      conversationId: conv.conversationId,
      role: 'user' as const,
      content: parsed.data.content,
      createdAt: new Date().toISOString(),
    };
    await this.store.saveMessage(userMsg);

    const aiRes = await this.ai.generateGiftReply(event, history, parsed.data.content);
    const assistantMsg = {
      messageId: crypto.randomUUID(),
      conversationId: conv.conversationId,
      role: 'assistant' as const,
      content: aiRes.reply,
      recommendations: aiRes.recommendations,
      createdAt: new Date().toISOString(),
    };
    await this.store.saveMessage(assistantMsg);

    return { status: 201, body: { userMessage: userMsg, assistantMessage: assistantMsg, source: aiRes.source } };
  }

  private async handleCreateGift(userId: string, eventId: string, body: unknown): Promise<ApiResponse> {
    const event = await this.store.getEvent(userId, eventId);
    if (!event) return { status: 404, body: { error: 'Event not found' } };
    const parsed = GiftCreateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const now = new Date().toISOString();
    const gift: Gift = {
      giftId: crypto.randomUUID(),
      eventId,
      userId,
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    await this.store.saveGift(gift);
    return { status: 201, body: { gift } };
  }

  private async handleUpdateGift(userId: string, giftId: string, body: unknown): Promise<ApiResponse> {
    const existing = await this.store.getGift(userId, giftId);
    if (!existing) return { status: 404, body: { error: 'Gift not found' } };
    const parsed = GiftUpdateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const updated: Gift = { ...existing, ...parsed.data, updatedAt: new Date().toISOString() };
    await this.store.saveGift(updated);
    return { status: 200, body: { gift: updated } };
  }

  private async handleCreateTask(userId: string, eventId: string, body: unknown): Promise<ApiResponse> {
    const event = await this.store.getEvent(userId, eventId);
    if (!event) return { status: 404, body: { error: 'Event not found' } };
    const parsed = TaskCreateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const now = new Date().toISOString();
    const task: PreparationTask = {
      taskId: crypto.randomUUID(),
      eventId,
      userId,
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    await this.store.saveTask(task);
    return { status: 201, body: { task } };
  }

  private async handleUpdateTask(userId: string, taskId: string, body: unknown): Promise<ApiResponse> {
    const existing = await this.store.getTask(userId, taskId);
    if (!existing) return { status: 404, body: { error: 'Task not found' } };
    const parsed = TaskUpdateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const updated: PreparationTask = { ...existing, ...parsed.data, updatedAt: new Date().toISOString() };
    await this.store.saveTask(updated);
    return { status: 200, body: { task: updated } };
  }

  private async handleOptimizePlan(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = PlannerOptimizeSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const events: Event[] = [];
    for (const id of parsed.data.eventIds) {
      const ev = await this.store.getEvent(userId, id);
      if (ev) events.push(ev);
    }
    if (events.length === 0) return { status: 400, body: { error: 'No valid events selected' } };

    const matrix: TravelMatrix = { fromOrigin: {}, between: {}, isEstimate: false };
    for (const ev of events) {
      const leg = await this.location.calculateRoute(parsed.data.origin, ev.venue);
      matrix.fromOrigin[ev.eventId] = { travelMinutes: leg.travelMinutes, distanceKm: leg.distanceKm };
      if (leg.isEstimate) matrix.isEstimate = true;
      matrix.between[ev.eventId] = {};
      for (const other of events) {
        if (ev.eventId === other.eventId) continue;
        const betweenLeg = await this.location.calculateRoute(ev.venue, other.venue);
        matrix.between[ev.eventId][other.eventId] = {
          travelMinutes: betweenLeg.travelMinutes,
          distanceKm: betweenLeg.distanceKm,
        };
        if (betweenLeg.isEstimate) matrix.isEstimate = true;
      }
    }

    const plan = optimizeAttendance({
      userId,
      origin: parsed.data.origin,
      events,
      matrix,
      strategy: parsed.data.strategy,
      bufferMinutes: parsed.data.bufferMinutes,
    });
    await this.store.savePlan(plan);
    return { status: 200, body: { plan } };
  }

  private async handleCreateReminder(userId: string, body: unknown): Promise<ApiResponse> {
    const parsed = ReminderCreateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };
    const now = new Date().toISOString();
    const reminder: Reminder = {
      reminderId: crypto.randomUUID(),
      userId,
      ...parsed.data,
      version: 1,
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    };
    await this.store.saveReminder(reminder);
    await this.scheduler.scheduleReminder(reminder);
    return { status: 201, body: { reminder } };
  }

  private async handleUpdateReminder(userId: string, reminderId: string, body: unknown): Promise<ApiResponse> {
    const existing = await this.store.getReminder(userId, reminderId);
    if (!existing) return { status: 404, body: { error: 'Reminder not found' } };
    const parsed = ReminderUpdateSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const updated: Reminder = {
      ...existing,
      ...parsed.data,
      version: existing.version + 1,
      updatedAt: new Date().toISOString(),
    };
    await this.store.saveReminder(updated);
    if (updated.status === 'CANCELLED') {
      await this.scheduler.cancelSchedule(updated.reminderId);
    } else {
      await this.scheduler.scheduleReminder(updated);
    }
    return { status: 200, body: { reminder: updated } };
  }

  private async handleSnoozeReminder(userId: string, reminderId: string, body: unknown): Promise<ApiResponse> {
    const existing = await this.store.getReminder(userId, reminderId);
    if (!existing) return { status: 404, body: { error: 'Reminder not found' } };
    const parsed = ReminderSnoozeSchema.safeParse(body);
    if (!parsed.success) return { status: 400, body: { error: parsed.error.flatten() } };

    const nextTime = new Date(Date.now() + parsed.data.snoozeMinutes * 60_000).toISOString();
    const updated: Reminder = {
      ...existing,
      scheduledAt: nextTime,
      status: 'SNOOZED',
      version: existing.version + 1,
      updatedAt: new Date().toISOString(),
    };
    await this.store.saveReminder(updated);
    await this.scheduler.scheduleReminder(updated);
    return { status: 200, body: { reminder: updated } };
  }
}
