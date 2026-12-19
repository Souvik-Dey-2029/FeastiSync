import { z } from 'zod';

export const GeoLocationSchema = z.object({
  address: z.string().min(1, 'Address is required'),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  label: z.string().optional(),
});

export const AlertSettingsSchema = z.object({
  webPushEnabled: z.boolean().default(true),
  emailEnabled: z.boolean().default(false),
  defaultLeadMinutes: z.number().int().min(5).max(10080).default(60),
  quietHoursStart: z.string().optional(),
  quietHoursEnd: z.string().optional(),
});

export const UserPreferencesUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  timezone: z.string().min(1).optional(),
  language: z.string().min(2).optional(),
  defaultOrigin: GeoLocationSchema.optional(),
  alertSettings: AlertSettingsSchema.optional(),
  onboardingCompleted: z.boolean().optional(),
});

export const EventCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  category: z.string().max(100).optional(),
  startAt: z.string().datetime({ message: 'Valid ISO startAt is required' }),
  endAt: z.string().datetime({ message: 'Valid ISO endAt is required' }),
  venue: GeoLocationSchema,
  priority: z.number().int().min(1).max(5).default(3),
  minAttendanceMinutes: z.number().int().min(10).max(1440).default(60),
  requirement: z.enum(['MUST_ATTEND', 'OPTIONAL']).default('OPTIONAL'),
  invitationFileId: z.string().optional(),
});

export const EventUpdateSchema = EventCreateSchema.partial().extend({
  status: z.enum(['DRAFT', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
});

export const PresignUploadSchema = z.object({
  fileName: z.string().min(1).max(255),
  mimeType: z.string().min(1).max(128),
  mediaType: z.enum(['IMAGE', 'PDF', 'VOICE']),
});

export const ExtractionTextSchema = z.object({
  text: z.string().min(5, 'Invitation text is too short').max(20000),
  fileName: z.string().optional(),
});

export const ExtractionFileSchema = z.object({
  fileId: z.string().min(1),
  s3Key: z.string().min(1),
  mimeType: z.string().optional(),
  rawTextHint: z.string().optional(),
});

export const ExtractionConfirmSchema = z.object({
  candidates: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        category: z.string().optional(),
        startAt: z.string().datetime(),
        endAt: z.string().datetime(),
        venue: GeoLocationSchema,
        priority: z.number().int().min(1).max(5).default(3),
        minAttendanceMinutes: z.number().int().min(10).max(1440).default(60),
        requirement: z.enum(['MUST_ATTEND', 'OPTIONAL']).default('OPTIONAL'),
      })
    )
    .min(1, 'At least one event must be confirmed'),
});

export const GiftCreateSchema = z.object({
  name: z.string().min(1).max(200),
  recipient: z.string().max(150).optional(),
  budget: z.number().min(0).max(1000000).default(0),
  estimatedRange: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
  purchaseStatus: z
    .enum([
      'UNDECIDED',
      'SELECTED',
      'ORDERED',
      'RECEIVED',
      'READY',
      'DELIVERED',
      'NOT_REQUIRED',
      'PENDING',
    ])
    .default('SELECTED'),
  deliveryDeadline: z.string().datetime().optional(),
});

export const GiftUpdateSchema = GiftCreateSchema.partial();

export const TaskCreateSchema = z.object({
  title: z.string().min(1).max(200),
  dueAt: z.string().datetime(),
  budget: z.number().min(0).optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).default('TODO'),
});

export const TaskUpdateSchema = TaskCreateSchema.partial();

export const ConversationMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const GeocodeRequestSchema = z.object({
  address: z.string().min(2),
});

export const RoutesRequestSchema = z.object({
  origin: GeoLocationSchema,
  destinations: z.array(GeoLocationSchema).min(1).max(20),
});

export const PlannerOptimizeSchema = z.object({
  origin: GeoLocationSchema,
  eventIds: z.array(z.string()).min(1).max(15),
  strategy: z.enum(['MAX_ATTENDANCE', 'PRIORITY_FIRST', 'MIN_TRAVEL']).default('MAX_ATTENDANCE'),
  bufferMinutes: z.number().int().min(0).max(120).default(15),
});

export const ReminderCreateSchema = z.object({
  eventId: z.string().min(1),
  taskId: z.string().optional(),
  title: z.string().min(1).max(200),
  scheduledAt: z.string().datetime(),
});

export const ReminderUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  scheduledAt: z.string().datetime().optional(),
  status: z.enum(['SCHEDULED', 'CANCELLED']).optional(),
});

export const ReminderSnoozeSchema = z.object({
  snoozeMinutes: z.number().int().min(5).max(1440).default(15),
});

export const PushSubscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});
