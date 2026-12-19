// Domain types aligned with FestiSync UML Domain Class Diagram

export interface GeoLocation {
  address: string;
  lat?: number;
  lng?: number;
  label?: string;
}

export interface AlertSettings {
  webPushEnabled: boolean;
  emailEnabled: boolean;
  defaultLeadMinutes: number;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

export interface User {
  userId: string;
  email: string;
  name: string;
  timezone: string;
  createdAt: string;
}

export interface UserPreferences {
  userId: string;
  language: string;
  defaultOrigin: GeoLocation;
  alertSettings: AlertSettings;
  onboardingCompleted: boolean;
}

export type EventStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export type EventAttendanceRequirement = 'MUST_ATTEND' | 'OPTIONAL';

export interface Event {
  eventId: string;
  userId: string;
  invitationFileId?: string;
  title: string;
  description?: string;
  category?: string;
  startAt: string; // UTC ISO
  endAt: string;   // UTC ISO
  venue: GeoLocation;
  priority: number; // 1 (highest) to 5 (lowest)
  minAttendanceMinutes: number;
  requirement: EventAttendanceRequirement;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export type MediaType = 'IMAGE' | 'PDF' | 'TEXT' | 'VOICE' | 'MANUAL';

export interface InvitationFile {
  fileId: string;
  userId: string;
  s3Key: string;
  fileName: string;
  mediaType: MediaType;
  mimeType: string;
  createdAt: string;
}

export type JobStatus = 'PENDING' | 'PROCESSING' | 'NEEDS_REVIEW' | 'CONFIRMED' | 'FAILED';

export interface ExtractedEventCandidate {
  candidateId: string;
  title: string;
  description?: string;
  category?: string;
  startAt?: string;
  endAt?: string;
  venueAddress?: string;
  uncertainFields: string[];
  missingFields: string[];
  evidence?: string;
  confidence: number;
}

export interface ExtractionJob {
  jobId: string;
  userId: string;
  fileId: string;
  status: JobStatus;
  rawText?: string;
  draftPayload: {
    candidates: ExtractedEventCandidate[];
    warnings: string[];
  };
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export type GiftStatus =
  | 'UNDECIDED'
  | 'SELECTED'
  | 'ORDERED'
  | 'RECEIVED'
  | 'READY'
  | 'DELIVERED'
  | 'NOT_REQUIRED'
  | 'PENDING';

export interface Gift {
  giftId: string;
  eventId: string;
  userId: string;
  name: string;
  recipient?: string;
  budget: number;
  estimatedRange?: string;
  notes?: string;
  purchaseStatus: GiftStatus;
  deliveryDeadline?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface PreparationTask {
  taskId: string;
  eventId: string;
  userId: string;
  title: string;
  dueAt: string;
  budget?: number;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  conversationId: string;
  eventId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export type MessageRole = 'user' | 'assistant' | 'system';

export interface GiftRecommendation {
  name: string;
  estimatedPriceRange: string;
  suitabilityReason: string;
  category: string;
}

export interface Message {
  messageId: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  recommendations?: GiftRecommendation[];
  createdAt: string;
}

export type PlanStrategy = 'MAX_ATTENDANCE' | 'PRIORITY_FIRST' | 'MIN_TRAVEL';
export type PlanStatus = 'DRAFT' | 'CONFIRMED' | 'ARCHIVED';

export interface PlanItem {
  planItemId: string;
  planId: string;
  eventId: string;
  eventTitle: string;
  arrivalAt: string;
  leaveAt: string;
  travelMinutes: number;
  distanceKm?: number;
  included: boolean;
  reason: string;
}

export interface AttendancePlan {
  planId: string;
  userId: string;
  strategy: PlanStrategy;
  status: PlanStatus;
  origin: GeoLocation;
  items: PlanItem[];
  conflicts: string[];
  totalTravelMinutes: number;
  attendedCount: number;
  routeIsEstimate: boolean;
  createdAt: string;
}

export type ReminderStatus = 'SCHEDULED' | 'SENT' | 'SNOOZED' | 'CANCELLED' | 'SUPPRESSED' | 'FAILED';

export interface Reminder {
  reminderId: string;
  userId: string;
  eventId: string;
  taskId?: string;
  title: string;
  scheduledAt: string;
  version: number;
  status: ReminderStatus;
  createdAt: string;
  updatedAt: string;
}

export type NotificationResult = 'DELIVERED' | 'SUPPRESSED' | 'FAILED';

export interface NotificationLog {
  logId: string;
  reminderId: string;
  userId: string;
  attemptedAt: string;
  result: NotificationResult;
  detail: string;
}

export interface PushSubscriptionRecord {
  subscriptionId: string;
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  createdAt: string;
}
