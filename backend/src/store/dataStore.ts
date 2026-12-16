import {
  User,
  UserPreferences,
  Event,
  InvitationFile,
  ExtractionJob,
  Gift,
  PreparationTask,
  Conversation,
  Message,
  AttendancePlan,
  Reminder,
  NotificationLog,
  PushSubscriptionRecord,
} from '@festisync/shared';
import fs from 'node:fs';
import path from 'node:path';

export interface DataStore {
  // Users & Preferences
  getUser(userId: string): Promise<User | null>;
  saveUser(user: User): Promise<void>;
  getUserByEmail(email: string): Promise<(User & { passwordHash?: string }) | null>;
  saveUserWithPassword(user: User & { passwordHash: string }): Promise<void>;
  getPreferences(userId: string): Promise<UserPreferences | null>;
  savePreferences(prefs: UserPreferences): Promise<void>;

  // Events
  listEvents(userId: string): Promise<Event[]>;
  getEvent(userId: string, eventId: string): Promise<Event | null>;
  saveEvent(event: Event): Promise<void>;
  deleteEvent(userId: string, eventId: string): Promise<boolean>;

  // Invitation Files & Extraction Jobs
  saveInvitationFile(file: InvitationFile): Promise<void>;
  getInvitationFile(userId: string, fileId: string): Promise<InvitationFile | null>;
  saveExtractionJob(job: ExtractionJob): Promise<void>;
  getExtractionJob(userId: string, jobId: string): Promise<ExtractionJob | null>;

  // Gifts & Tasks
  listGiftsByEvent(userId: string, eventId: string): Promise<Gift[]>;
  listAllGifts(userId: string): Promise<Gift[]>;
  getGift(userId: string, giftId: string): Promise<Gift | null>;
  saveGift(gift: Gift): Promise<void>;
  listTasksByEvent(userId: string, eventId: string): Promise<PreparationTask[]>;
  listAllTasks(userId: string): Promise<PreparationTask[]>;
  getTask(userId: string, taskId: string): Promise<PreparationTask | null>;
  saveTask(task: PreparationTask): Promise<void>;

  // Conversations & Messages
  getConversationByEvent(userId: string, eventId: string): Promise<Conversation | null>;
  saveConversation(conv: Conversation): Promise<void>;
  listMessages(conversationId: string): Promise<Message[]>;
  saveMessage(msg: Message): Promise<void>;

  // Attendance Plans
  listPlans(userId: string): Promise<AttendancePlan[]>;
  getPlan(userId: string, planId: string): Promise<AttendancePlan | null>;
  savePlan(plan: AttendancePlan): Promise<void>;

  // Reminders, Logs & Push Subscriptions
  listReminders(userId: string): Promise<Reminder[]>;
  getReminder(userId: string, reminderId: string): Promise<Reminder | null>;
  saveReminder(reminder: Reminder): Promise<void>;
  deleteReminder(userId: string, reminderId: string): Promise<boolean>;
  listNotificationLogs(userId: string): Promise<NotificationLog[]>;
  saveNotificationLog(log: NotificationLog): Promise<void>;
  listPushSubscriptions(userId: string): Promise<PushSubscriptionRecord[]>;
  savePushSubscription(sub: PushSubscriptionRecord): Promise<void>;
}

interface LocalDbState {
  users: Record<string, User & { passwordHash?: string }>;
  preferences: Record<string, UserPreferences>;
  events: Record<string, Event>;
  invitationFiles: Record<string, InvitationFile>;
  extractionJobs: Record<string, ExtractionJob>;
  gifts: Record<string, Gift>;
  tasks: Record<string, PreparationTask>;
  conversations: Record<string, Conversation>;
  messages: Record<string, Message>;
  plans: Record<string, AttendancePlan>;
  reminders: Record<string, Reminder>;
  notificationLogs: Record<string, NotificationLog>;
  pushSubscriptions: Record<string, PushSubscriptionRecord>;
}

export class LocalJsonDataStore implements DataStore {
  private filePath: string;
  private state: LocalDbState;

  constructor(filePath?: string) {
    this.filePath = filePath || path.join(process.cwd(), '.local-data', 'festisync-db.json');
    this.state = this.load();
  }

  private load(): LocalDbState {
    try {
      if (fs.existsSync(this.filePath)) {
        return JSON.parse(fs.readFileSync(this.filePath, 'utf8')) as LocalDbState;
      }
    } catch {
      // Fallback to fresh state
    }
    return {
      users: {},
      preferences: {},
      events: {},
      invitationFiles: {},
      extractionJobs: {},
      gifts: {},
      tasks: {},
      conversations: {},
      messages: {},
      plans: {},
      reminders: {},
      notificationLogs: {},
      pushSubscriptions: {},
    };
  }

  private persist(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2), 'utf8');
  }

  async getUser(userId: string): Promise<User | null> {
    const u = this.state.users[userId];
    if (!u) return null;
    const { passwordHash: _, ...rest } = u;
    return rest;
  }

  async saveUser(user: User): Promise<void> {
    const existing = this.state.users[user.userId];
    this.state.users[user.userId] = { ...existing, ...user };
    this.persist();
  }

  async getUserByEmail(email: string): Promise<(User & { passwordHash?: string }) | null> {
    const normalized = email.trim().toLowerCase();
    return (
      Object.values(this.state.users).find((u) => u.email.toLowerCase() === normalized) || null
    );
  }

  async saveUserWithPassword(user: User & { passwordHash: string }): Promise<void> {
    this.state.users[user.userId] = user;
    this.persist();
  }

  async getPreferences(userId: string): Promise<UserPreferences | null> {
    return this.state.preferences[userId] || null;
  }

  async savePreferences(prefs: UserPreferences): Promise<void> {
    this.state.preferences[prefs.userId] = prefs;
    this.persist();
  }

  async listEvents(userId: string): Promise<Event[]> {
    return Object.values(this.state.events)
      .filter((e) => e.userId === userId)
      .sort((a, b) => a.startAt.localeCompare(b.startAt));
  }

  async getEvent(userId: string, eventId: string): Promise<Event | null> {
    const ev = this.state.events[eventId];
    return ev && ev.userId === userId ? ev : null;
  }

  async saveEvent(event: Event): Promise<void> {
    this.state.events[event.eventId] = event;
    this.persist();
  }

  async deleteEvent(userId: string, eventId: string): Promise<boolean> {
    const ev = this.state.events[eventId];
    if (!ev || ev.userId !== userId) return false;
    delete this.state.events[eventId];
    this.persist();
    return true;
  }

  async saveInvitationFile(file: InvitationFile): Promise<void> {
    this.state.invitationFiles[file.fileId] = file;
    this.persist();
  }

  async getInvitationFile(userId: string, fileId: string): Promise<InvitationFile | null> {
    const f = this.state.invitationFiles[fileId];
    return f && f.userId === userId ? f : null;
  }

  async saveExtractionJob(job: ExtractionJob): Promise<void> {
    this.state.extractionJobs[job.jobId] = job;
    this.persist();
  }

  async getExtractionJob(userId: string, jobId: string): Promise<ExtractionJob | null> {
    const j = this.state.extractionJobs[jobId];
    return j && j.userId === userId ? j : null;
  }

  async listGiftsByEvent(userId: string, eventId: string): Promise<Gift[]> {
    return Object.values(this.state.gifts).filter(
      (g) => g.userId === userId && g.eventId === eventId
    );
  }

  async listAllGifts(userId: string): Promise<Gift[]> {
    return Object.values(this.state.gifts).filter((g) => g.userId === userId);
  }

  async getGift(userId: string, giftId: string): Promise<Gift | null> {
    const g = this.state.gifts[giftId];
    return g && g.userId === userId ? g : null;
  }

  async saveGift(gift: Gift): Promise<void> {
    this.state.gifts[gift.giftId] = gift;
    this.persist();
  }

  async listTasksByEvent(userId: string, eventId: string): Promise<PreparationTask[]> {
    return Object.values(this.state.tasks)
      .filter((t) => t.userId === userId && t.eventId === eventId)
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  }

  async listAllTasks(userId: string): Promise<PreparationTask[]> {
    return Object.values(this.state.tasks)
      .filter((t) => t.userId === userId)
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  }

  async getTask(userId: string, taskId: string): Promise<PreparationTask | null> {
    const t = this.state.tasks[taskId];
    return t && t.userId === userId ? t : null;
  }

  async saveTask(task: PreparationTask): Promise<void> {
    this.state.tasks[task.taskId] = task;
    this.persist();
  }

  async getConversationByEvent(userId: string, eventId: string): Promise<Conversation | null> {
    return (
      Object.values(this.state.conversations).find(
        (c) => c.userId === userId && c.eventId === eventId
      ) || null
    );
  }

  async saveConversation(conv: Conversation): Promise<void> {
    this.state.conversations[conv.conversationId] = conv;
    this.persist();
  }

  async listMessages(conversationId: string): Promise<Message[]> {
    return Object.values(this.state.messages)
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async saveMessage(msg: Message): Promise<void> {
    this.state.messages[msg.messageId] = msg;
    this.persist();
  }

  async listPlans(userId: string): Promise<AttendancePlan[]> {
    return Object.values(this.state.plans)
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getPlan(userId: string, planId: string): Promise<AttendancePlan | null> {
    const p = this.state.plans[planId];
    return p && p.userId === userId ? p : null;
  }

  async savePlan(plan: AttendancePlan): Promise<void> {
    this.state.plans[plan.planId] = plan;
    this.persist();
  }

  async listReminders(userId: string): Promise<Reminder[]> {
    return Object.values(this.state.reminders)
      .filter((r) => r.userId === userId)
      .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  }

  async getReminder(userId: string, reminderId: string): Promise<Reminder | null> {
    const r = this.state.reminders[reminderId];
    return r && r.userId === userId ? r : null;
  }

  async saveReminder(reminder: Reminder): Promise<void> {
    this.state.reminders[reminder.reminderId] = reminder;
    this.persist();
  }

  async deleteReminder(userId: string, reminderId: string): Promise<boolean> {
    const r = this.state.reminders[reminderId];
    if (!r || r.userId !== userId) return false;
    delete this.state.reminders[reminderId];
    this.persist();
    return true;
  }

  async listNotificationLogs(userId: string): Promise<NotificationLog[]> {
    return Object.values(this.state.notificationLogs)
      .filter((l) => l.userId === userId)
      .sort((a, b) => b.attemptedAt.localeCompare(a.attemptedAt));
  }

  async saveNotificationLog(log: NotificationLog): Promise<void> {
    this.state.notificationLogs[log.logId] = log;
    this.persist();
  }

  async listPushSubscriptions(userId: string): Promise<PushSubscriptionRecord[]> {
    return Object.values(this.state.pushSubscriptions).filter((s) => s.userId === userId);
  }

  async savePushSubscription(sub: PushSubscriptionRecord): Promise<void> {
    this.state.pushSubscriptions[sub.subscriptionId] = sub;
    this.persist();
  }
}
