import {
  SchedulerClient,
  CreateScheduleCommand,
  DeleteScheduleCommand,
} from '@aws-sdk/client-scheduler';
import webpush from 'web-push';
import { PushSubscriptionRecord, Reminder } from '@festisync/shared';
import { AppConfig } from '../config';

export class SchedulerAdapter {
  private scheduler: SchedulerClient | null = null;

  constructor(private config: AppConfig) {
    if (config.mode === 'aws') {
      this.scheduler = new SchedulerClient({ region: config.awsRegion });
    }
    if (config.vapidPublicKey && config.vapidPrivateKey) {
      webpush.setVapidDetails(config.vapidSubject, config.vapidPublicKey, config.vapidPrivateKey);
    }
  }

  async scheduleReminder(reminder: Reminder): Promise<void> {
    if (!this.scheduler || !this.config.eventBridgeRoleArn || !this.config.reminderLambdaArn) {
      return;
    }

    const scheduleName = `festisync-rem-${reminder.reminderId}`;
    const atExpression = `at(${reminder.scheduledAt.replace(/\.\d{3}Z$/, '')})`;

    await this.scheduler.send(
      new CreateScheduleCommand({
        Name: scheduleName,
        ScheduleExpression: atExpression,
        FlexibleTimeWindow: { Mode: 'OFF' },
        Target: {
          Arn: this.config.reminderLambdaArn,
          RoleArn: this.config.eventBridgeRoleArn,
          Input: JSON.stringify({
            reminderId: reminder.reminderId,
            userId: reminder.userId,
            version: reminder.version,
          }),
        },
        ActionAfterCompletion: 'DELETE',
      })
    );
  }

  async cancelSchedule(reminderId: string): Promise<void> {
    if (!this.scheduler) return;
    try {
      await this.scheduler.send(
        new DeleteScheduleCommand({
          Name: `festisync-rem-${reminderId}`,
        })
      );
    } catch {
      // Ignore if already deleted
    }
  }

  async sendWebPush(
    subscriptions: PushSubscriptionRecord[],
    payload: { title: string; body: string; eventId: string }
  ): Promise<{ sent: number; failed: number }> {
    if (!this.config.vapidPublicKey || !this.config.vapidPrivateKey || subscriptions.length === 0) {
      return { sent: 0, failed: 0 };
    }

    let sent = 0;
    let failed = 0;
    for (const sub of subscriptions) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          JSON.stringify(payload)
        );
        sent++;
      } catch {
        failed++;
      }
    }
    return { sent, failed };
  }
}
