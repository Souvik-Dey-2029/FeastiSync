import { describe, it, expect } from 'vitest';
import { optimizeAttendance, TravelMatrix } from '../../backend/src/services/attendanceOptimizer';
import { Event } from '../../shared/src/types';

function makeEvent(id: string, title: string, start: string, end: string, priority = 3, req: 'MUST_ATTEND' | 'OPTIONAL' = 'OPTIONAL'): Event {
  return {
    eventId: id,
    userId: 'u1',
    title,
    startAt: start,
    endAt: end,
    venue: { address: `${title} Venue`, lat: 37.78, lng: -122.41 },
    priority,
    minAttendanceMinutes: 60,
    requirement: req,
    status: 'CONFIRMED',
    createdAt: start,
    updatedAt: start,
  };
}

describe('Attendance Optimizer', () => {
  it('selects non-overlapping events and explains conflicts', () => {
    const e1 = makeEvent('e1', 'Haldi', '2026-12-20T10:00:00Z', '2026-12-20T12:00:00Z', 1, 'MUST_ATTEND');
    const e2 = makeEvent('e2', 'Overlapping Brunch', '2026-12-20T10:30:00Z', '2026-12-20T12:00:00Z', 3, 'OPTIONAL');
    const e3 = makeEvent('e3', 'Sangeet', '2026-12-20T15:00:00Z', '2026-12-20T18:00:00Z', 2, 'MUST_ATTEND');

    const matrix: TravelMatrix = {
      fromOrigin: {
        e1: { travelMinutes: 15, distanceKm: 5 },
        e2: { travelMinutes: 15, distanceKm: 5 },
        e3: { travelMinutes: 20, distanceKm: 8 },
      },
      between: {
        e1: { e2: { travelMinutes: 20, distanceKm: 6 }, e3: { travelMinutes: 25, distanceKm: 9 } },
        e2: { e1: { travelMinutes: 20, distanceKm: 6 }, e3: { travelMinutes: 25, distanceKm: 9 } },
        e3: { e1: { travelMinutes: 25, distanceKm: 9 }, e2: { travelMinutes: 25, distanceKm: 9 } },
      },
      isEstimate: true,
    };

    const plan = optimizeAttendance({
      userId: 'u1',
      origin: { address: 'Home' },
      events: [e1, e2, e3],
      matrix,
      strategy: 'MAX_ATTENDANCE',
      bufferMinutes: 15,
    });

    expect(plan.attendedCount).toBe(2);
    expect(plan.items.find((i) => i.eventId === 'e1')?.included).toBe(true);
    expect(plan.items.find((i) => i.eventId === 'e3')?.included).toBe(true);
    expect(plan.items.find((i) => i.eventId === 'e2')?.included).toBe(false);
    expect(plan.conflicts.length).toBe(1);
  });
});
