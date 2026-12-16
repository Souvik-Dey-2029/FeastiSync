import {
  AttendancePlan,
  Event,
  GeoLocation,
  PlanItem,
  PlanStrategy,
} from '@festisync/shared';
import crypto from 'node:crypto';

export interface TravelMatrix {
  fromOrigin: Record<string, { travelMinutes: number; distanceKm: number }>;
  between: Record<string, Record<string, { travelMinutes: number; distanceKm: number }>>;
  isEstimate: boolean;
}

export interface OptimizeInput {
  userId: string;
  origin: GeoLocation;
  events: Event[];
  matrix: TravelMatrix;
  strategy: PlanStrategy;
  bufferMinutes: number;
}

interface CandidateState {
  chosen: {
    event: Event;
    arrivalMs: number;
    leaveMs: number;
    travelMinutes: number;
    distanceKm: number;
  }[];
  totalTravelMinutes: number;
  priorityScore: number;
}

export function optimizeAttendance(input: OptimizeInput): AttendancePlan {
  const { userId, origin, events, matrix, strategy, bufferMinutes } = input;
  const planId = crypto.randomUUID();

  // Sort chronologically by startAt
  const sorted = [...events]
    .filter((e) => e.status !== 'CANCELLED')
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  let best: CandidateState = {
    chosen: [],
    totalTravelMinutes: 0,
    priorityScore: 0,
  };

  function isBetter(a: CandidateState, b: CandidateState): boolean {
    if (strategy === 'MAX_ATTENDANCE') {
      if (a.chosen.length !== b.chosen.length) return a.chosen.length > b.chosen.length;
      if (a.priorityScore !== b.priorityScore) return a.priorityScore > b.priorityScore;
      return a.totalTravelMinutes < b.totalTravelMinutes;
    }
    if (strategy === 'PRIORITY_FIRST') {
      if (a.priorityScore !== b.priorityScore) return a.priorityScore > b.priorityScore;
      if (a.chosen.length !== b.chosen.length) return a.chosen.length > b.chosen.length;
      return a.totalTravelMinutes < b.totalTravelMinutes;
    }
    // MIN_TRAVEL
    if (a.chosen.length === 0 && b.chosen.length > 0) return false;
    if (b.chosen.length === 0 && a.chosen.length > 0) return true;
    if (a.totalTravelMinutes !== b.totalTravelMinutes) {
      return a.totalTravelMinutes < b.totalTravelMinutes;
    }
    return a.chosen.length > b.chosen.length;
  }

  function backtrack(index: number, current: CandidateState): void {
    // Pruning: even if we take all remaining events, can we beat best?
    if (strategy === 'MAX_ATTENDANCE') {
      const maxPossible = current.chosen.length + (sorted.length - index);
      if (maxPossible < best.chosen.length) return;
    }

    if (index >= sorted.length) {
      if (isBetter(current, best)) {
        best = {
          chosen: [...current.chosen],
          totalTravelMinutes: current.totalTravelMinutes,
          priorityScore: current.priorityScore,
        };
      }
      return;
    }

    const ev = sorted[index];
    const evStartMs = new Date(ev.startAt).getTime();
    const evEndMs = new Date(ev.endAt).getTime();
    const minStayMs = ev.minAttendanceMinutes * 60_000;

    // Try including `ev`
    const last = current.chosen[current.chosen.length - 1];
    const leg = last
      ? matrix.between[last.event.eventId]?.[ev.eventId] || { travelMinutes: 20, distanceKm: 5 }
      : matrix.fromOrigin[ev.eventId] || { travelMinutes: 20, distanceKm: 5 };

    const travelMs = leg.travelMinutes * 60_000;
    const bufferMs = bufferMinutes * 60_000;
    const earliestArrivalMs = last ? last.leaveMs + travelMs + bufferMs : evStartMs;
    const actualArrivalMs = Math.max(evStartMs, earliestArrivalMs);
    const feasibleLeaveMs = Math.min(evEndMs, actualArrivalMs + minStayMs);

    if (actualArrivalMs + minStayMs <= evEndMs) {
      const priorityWeight = 6 - ev.priority; // priority 1 => weight 5
      current.chosen.push({
        event: ev,
        arrivalMs: actualArrivalMs,
        leaveMs: feasibleLeaveMs,
        travelMinutes: leg.travelMinutes,
        distanceKm: leg.distanceKm,
      });
      current.totalTravelMinutes += leg.travelMinutes;
      current.priorityScore += priorityWeight + (ev.requirement === 'MUST_ATTEND' ? 10 : 0);

      backtrack(index + 1, current);

      current.chosen.pop();
      current.totalTravelMinutes -= leg.travelMinutes;
      current.priorityScore -= priorityWeight + (ev.requirement === 'MUST_ATTEND' ? 10 : 0);
    }

    // Try skipping `ev` (unless we want to explore skipping even must-attend to see conflicts)
    backtrack(index + 1, current);
  }

  backtrack(0, { chosen: [], totalTravelMinutes: 0, priorityScore: 0 });

  const chosenMap = new Map(best.chosen.map((c) => [c.event.eventId, c]));
  const conflicts: string[] = [];

  const items: PlanItem[] = sorted.map((ev) => {
    const picked = chosenMap.get(ev.eventId);
    if (picked) {
      return {
        planItemId: crypto.randomUUID(),
        planId,
        eventId: ev.eventId,
        eventTitle: ev.title,
        arrivalAt: new Date(picked.arrivalMs).toISOString(),
        leaveAt: new Date(picked.leaveMs).toISOString(),
        travelMinutes: picked.travelMinutes,
        distanceKm: picked.distanceKm,
        included: true,
        reason: `Included (${strategy.toLowerCase().replace('_', ' ')}) with ${picked.travelMinutes} min travel`,
      };
    }

    const reason =
      ev.requirement === 'MUST_ATTEND'
        ? `Conflict: Must-attend event "${ev.title}" could not fit with travel & ${bufferMinutes}m buffer.`
        : `Skipped: Overlaps with higher-priority or tighter-window events.`;
    conflicts.push(reason);

    return {
      planItemId: crypto.randomUUID(),
      planId,
      eventId: ev.eventId,
      eventTitle: ev.title,
      arrivalAt: ev.startAt,
      leaveAt: ev.endAt,
      travelMinutes: 0,
      included: false,
      reason,
    };
  });

  return {
    planId,
    userId,
    strategy,
    status: 'DRAFT',
    origin,
    items,
    conflicts,
    totalTravelMinutes: best.totalTravelMinutes,
    attendedCount: best.chosen.length,
    routeIsEstimate: matrix.isEstimate,
    createdAt: new Date().toISOString(),
  };
}
