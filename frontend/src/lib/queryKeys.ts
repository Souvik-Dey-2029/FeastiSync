import { QueryClient } from '@tanstack/react-query';

/**
 * Canonical TanStack Query keys shared across Desktop, Tablet, and Mobile presentations.
 * Ensures both surfaces read and mutate the exact same API-backed cache.
 */
export const queryKeys = {
  events: ['events'] as const,
  event: (id: string) => ['event', id] as const,
  invitations: ['invitations'] as const,
  gifts: ['gifts'] as const,
  eventGifts: (eventId: string) => ['gifts', eventId] as const,
  tasks: ['tasks'] as const,
  eventTasks: (eventId: string) => ['tasks', eventId] as const,
  plans: ['plans'] as const,
  reminders: ['reminders'] as const,
  notifications: ['notifications'] as const,
  profile: ['profile'] as const,
  assistant: (eventId: string) => ['assistant', eventId] as const,
};

/**
 * Invalidate all dependent queries after an event, gift, task, plan, or reminder mutation.
 */
export async function invalidateEventRelated(queryClient: QueryClient, eventId?: string) {
  const keysToInvalidate: readonly (readonly unknown[])[] = [
    queryKeys.events,
    queryKeys.invitations,
    queryKeys.gifts,
    queryKeys.tasks,
    queryKeys.plans,
    queryKeys.reminders,
    queryKeys.notifications,
  ];

  await Promise.all([
    ...keysToInvalidate.map((key) => queryClient.invalidateQueries({ queryKey: key })),
    ...(eventId
      ? [
          queryClient.invalidateQueries({ queryKey: queryKeys.event(eventId) }),
          queryClient.invalidateQueries({ queryKey: queryKeys.eventGifts(eventId) }),
          queryClient.invalidateQueries({ queryKey: queryKeys.eventTasks(eventId) }),
          queryClient.invalidateQueries({ queryKey: queryKeys.assistant(eventId) }),
        ]
      : []),
  ]);
}
