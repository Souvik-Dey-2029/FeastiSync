import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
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
import { DataStore } from './dataStore';
import { AppConfig } from '../config';

export class DynamoDbDataStore implements DataStore {
  private doc: DynamoDBDocumentClient;
  private tableName: string;

  constructor(config: AppConfig, client?: DynamoDBDocumentClient) {
    this.tableName = config.dynamoTableName;
    if (client) {
      this.doc = client;
    } else {
      const raw = new DynamoDBClient({ region: config.awsRegion });
      this.doc = DynamoDBDocumentClient.from(raw, {
        marshallOptions: { removeUndefinedValues: true },
      });
    }
  }

  private userPk(userId: string): string {
    return `USER#${userId}`;
  }

  private async getItem<T>(pk: string, sk: string): Promise<T | null> {
    const res = await this.doc.send(
      new GetCommand({ TableName: this.tableName, Key: { pk, sk } })
    );
    return (res.Item?.data as T) || null;
  }

  private async putItem<T>(pk: string, sk: string, entityType: string, data: T): Promise<void> {
    await this.doc.send(
      new PutCommand({
        TableName: this.tableName,
        Item: { pk, sk, entityType, data },
      })
    );
  }

  private async queryPrefix<T>(pk: string, skPrefix: string): Promise<T[]> {
    const res = await this.doc.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: 'pk = :pk AND begins_with(sk, :prefix)',
        ExpressionAttributeValues: { ':pk': pk, ':prefix': skPrefix },
      })
    );
    return (res.Items || []).map((i) => i.data as T);
  }

  async getUser(userId: string): Promise<User | null> {
    const u = await this.getItem<User & { passwordHash?: string }>(this.userPk(userId), 'PROFILE');
    if (!u) return null;
    const { passwordHash: _, ...rest } = u;
    return rest;
  }

  async saveUser(user: User): Promise<void> {
    await this.putItem(this.userPk(user.userId), 'PROFILE', 'User', user);
  }

  async getUserByEmail(email: string): Promise<(User & { passwordHash?: string }) | null> {
    return this.getItem<User & { passwordHash?: string }>(
      `EMAIL#${email.trim().toLowerCase()}`,
      'LOOKUP'
    );
  }

  async saveUserWithPassword(user: User & { passwordHash: string }): Promise<void> {
    await this.putItem(this.userPk(user.userId), 'PROFILE', 'User', user);
    await this.putItem(`EMAIL#${user.email.trim().toLowerCase()}`, 'LOOKUP', 'EmailLookup', user);
  }

  async getPreferences(userId: string): Promise<UserPreferences | null> {
    return this.getItem<UserPreferences>(this.userPk(userId), 'PREFERENCES');
  }

  async savePreferences(prefs: UserPreferences): Promise<void> {
    await this.putItem(this.userPk(prefs.userId), 'PREFERENCES', 'UserPreferences', prefs);
  }

  async listEvents(userId: string): Promise<Event[]> {
    const items = await this.queryPrefix<Event>(this.userPk(userId), 'EVENT#');
    return items.sort((a, b) => a.startAt.localeCompare(b.startAt));
  }

  async getEvent(userId: string, eventId: string): Promise<Event | null> {
    return this.getItem<Event>(this.userPk(userId), `EVENT#${eventId}`);
  }

  async saveEvent(event: Event): Promise<void> {
    await this.putItem(this.userPk(event.userId), `EVENT#${event.eventId}`, 'Event', event);
  }

  async deleteEvent(userId: string, eventId: string): Promise<boolean> {
    const existing = await this.getEvent(userId, eventId);
    if (!existing) return false;
    await this.doc.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { pk: this.userPk(userId), sk: `EVENT#${eventId}` },
      })
    );
    return true;
  }

  async saveInvitationFile(file: InvitationFile): Promise<void> {
    await this.putItem(this.userPk(file.userId), `FILE#${file.fileId}`, 'InvitationFile', file);
  }

  async getInvitationFile(userId: string, fileId: string): Promise<InvitationFile | null> {
    return this.getItem<InvitationFile>(this.userPk(userId), `FILE#${fileId}`);
  }

  async saveExtractionJob(job: ExtractionJob): Promise<void> {
    await this.putItem(this.userPk(job.userId), `JOB#${job.jobId}`, 'ExtractionJob', job);
  }

  async getExtractionJob(userId: string, jobId: string): Promise<ExtractionJob | null> {
    return this.getItem<ExtractionJob>(this.userPk(userId), `JOB#${jobId}`);
  }

  async listGiftsByEvent(userId: string, eventId: string): Promise<Gift[]> {
    const all = await this.listAllGifts(userId);
    return all.filter((g) => g.eventId === eventId);
  }

  async listAllGifts(userId: string): Promise<Gift[]> {
    return this.queryPrefix<Gift>(this.userPk(userId), 'GIFT#');
  }

  async getGift(userId: string, giftId: string): Promise<Gift | null> {
    return this.getItem<Gift>(this.userPk(userId), `GIFT#${giftId}`);
  }

  async saveGift(gift: Gift): Promise<void> {
    await this.putItem(this.userPk(gift.userId), `GIFT#${gift.giftId}`, 'Gift', gift);
  }

  async listTasksByEvent(userId: string, eventId: string): Promise<PreparationTask[]> {
    const all = await this.listAllTasks(userId);
    return all.filter((t) => t.eventId === eventId);
  }

  async listAllTasks(userId: string): Promise<PreparationTask[]> {
    const items = await this.queryPrefix<PreparationTask>(this.userPk(userId), 'TASK#');
    return items.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  }

  async getTask(userId: string, taskId: string): Promise<PreparationTask | null> {
    return this.getItem<PreparationTask>(this.userPk(userId), `TASK#${taskId}`);
  }

  async saveTask(task: PreparationTask): Promise<void> {
    await this.putItem(this.userPk(task.userId), `TASK#${task.taskId}`, 'PreparationTask', task);
  }

  async getConversationByEvent(userId: string, eventId: string): Promise<Conversation | null> {
    return this.getItem<Conversation>(this.userPk(userId), `CONV#${eventId}`);
  }

  async saveConversation(conv: Conversation): Promise<void> {
    await this.putItem(this.userPk(conv.userId), `CONV#${conv.eventId}`, 'Conversation', conv);
  }

  async listMessages(conversationId: string): Promise<Message[]> {
    const items = await this.queryPrefix<Message>(`CONV#${conversationId}`, 'MSG#');
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async saveMessage(msg: Message): Promise<void> {
    await this.putItem(
      `CONV#${msg.conversationId}`,
      `MSG#${msg.createdAt}#${msg.messageId}`,
      'Message',
      msg
    );
  }

  async listPlans(userId: string): Promise<AttendancePlan[]> {
    const items = await this.queryPrefix<AttendancePlan>(this.userPk(userId), 'PLAN#');
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getPlan(userId: string, planId: string): Promise<AttendancePlan | null> {
    return this.getItem<AttendancePlan>(this.userPk(userId), `PLAN#${planId}`);
  }

  async savePlan(plan: AttendancePlan): Promise<void> {
    await this.putItem(this.userPk(plan.userId), `PLAN#${plan.planId}`, 'AttendancePlan', plan);
  }

  async listReminders(userId: string): Promise<Reminder[]> {
    const items = await this.queryPrefix<Reminder>(this.userPk(userId), 'REM#');
    return items.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  }

  async getReminder(userId: string, reminderId: string): Promise<Reminder | null> {
    return this.getItem<Reminder>(this.userPk(userId), `REM#${reminderId}`);
  }

  async saveReminder(reminder: Reminder): Promise<void> {
    await this.putItem(this.userPk(reminder.userId), `REM#${reminder.reminderId}`, 'Reminder', reminder);
  }

  async deleteReminder(userId: string, reminderId: string): Promise<boolean> {
    const existing = await this.getReminder(userId, reminderId);
    if (!existing) return false;
    await this.doc.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { pk: this.userPk(userId), sk: `REM#${reminderId}` },
      })
    );
    return true;
  }

  async listNotificationLogs(userId: string): Promise<NotificationLog[]> {
    const items = await this.queryPrefix<NotificationLog>(this.userPk(userId), 'LOG#');
    return items.sort((a, b) => b.attemptedAt.localeCompare(a.attemptedAt));
  }

  async saveNotificationLog(log: NotificationLog): Promise<void> {
    await this.putItem(
      this.userPk(log.userId),
      `LOG#${log.attemptedAt}#${log.logId}`,
      'NotificationLog',
      log
    );
  }

  async listPushSubscriptions(userId: string): Promise<PushSubscriptionRecord[]> {
    return this.queryPrefix<PushSubscriptionRecord>(this.userPk(userId), 'PUSH#');
  }

  async savePushSubscription(sub: PushSubscriptionRecord): Promise<void> {
    await this.putItem(
      this.userPk(sub.userId),
      `PUSH#${sub.subscriptionId}`,
      'PushSubscription',
      sub
    );
  }
}
