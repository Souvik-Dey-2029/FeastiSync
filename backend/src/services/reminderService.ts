import crypto from 'node:crypto';
import { NotificationLog, Reminder } from '@festisync/shared';
import { DataStore } from '../store/dataStore';
import { SchedulerAdapter } from '../adapters/schedulerAdapter';

export class ReminderService {
  constructor(
    private store: DataStore,
    private scheduler: SchedulerAdapter
  ) {}

  async processReminderDelivery(
    userId: string,
    reminderId: string,
    expectedVersion?: number
  ): Promise<NotificationLog> {
    const now = new Date().toISOString();
    const reminder = await this.store.getReminder(userId, reminderId);

    const log = async (result: NotificationLog['result'], detail: string): Promise<NotificationLog> => {
      const entry: NotificationLog = {
        logId: crypto.randomUUID(),
        reminderId,
        userId,
        attemptedAt: now,
        result,
        detail,
      };
      await this.store.saveNotificationLog(entry);
      return entry;
    };

    if (!reminder) {
      return log('SUPPRESSED', 'Reminder not found');
    }

    if (expectedVersion !== undefined && reminder.version !== expectedVersion) {
      return log('SUPPRESSED', `Stale reminder version (expected ${expectedVersion}, current ${reminder.version})`);
    }

    if (reminder.status === 'CANCELLED' || reminder.status === 'SENT') {
      return log('SUPPRESSED', `Reminder already ${reminder.status.toLowerCase()}`);
    }

    // Check linked event status
    const event = await this.store.getEvent(userId, reminder.eventId);
    if (!event || event.status === 'CANCELLED' || event.status === 'COMPLETED') {
      await this.store.saveReminder({ ...reminder, status: 'SUPPRESSED', updatedAt: now });
      return log('SUPPRESSED', `Linked event is ${event ? event.status.toLowerCase() : 'missing'}`);
    }

    // Check linked task status if taskId is present
    if (reminder.taskId) {
      const task = await this.store.getTask(userId, reminder.taskId);
      if (!task || task.status === 'COMPLETED' || task.status === 'CANCELLED') {
        await this.store.saveReminder({ ...reminder, status: 'SUPPRESSED', updatedAt: now });
        return log('SUPPRESSED', `Linked task is ${task ? task.status.toLowerCase() : 'missing'}`);
      }
    }

    // Attempt Web Push delivery
    const subs = await this.store.listPushSubscriptions(userId);
    const pushRes = await this.scheduler.sendWebPush(subs, {
      title: `FestiSync: ${reminder.title}`,
      body: `Upcoming: ${event.title} at ${event.venue.address}`,
      eventId: event.eventId,
    });

    const updated: Reminder = {
      ...reminder,
      status: 'SENT',
      updatedAt: now,
    };
    await this.store.saveReminder(updated);

    if (subs.length > 0 && pushRes.sent === 0 && pushRes.failed > 0) {
      return log('FAILED', `Web Push failed for ${pushRes.failed} subscription(s)`);
    }

    return log(
      'DELIVERED',
      subs.length > 0
        ? `Delivered via Web Push (${pushRes.sent} sent)`
        : 'Marked delivered in-app (no Web Push subscription registered)'
    );
  }
}
