import type { Day } from '@/lib/date';

/**
 * What Rizen counts, if you said yes to it. The question in the app and the privacy policy promise
 * that it is only this, so change them together. What we do with it: docs/analytics.md.
 */
export type Counted = {
  event: 'signed_up' | 'app_opened' | 'comeback_shown' | 'workout_finished';
  /** When it happened */
  at: number;
  /** No text in here, so a name or a note can't slip in. */
  properties?: Record<string, number | boolean>;
};

/** Something we counted, ready to be sent */
export type Waiting = Counted & {
  /** The same when we have to send it again, so it still counts once */
  uuid: string;
};

/** How far we got with counting */
export type Marks = {
  signedUp: boolean;
  openedOn: Day | null;
  /** Your last workout before the break that brought up the Comeback card */
  breakAfter: Day | null;
  /** When the newest workout we counted ended */
  workoutsUntil: number;
};

export const NO_MARKS: Marks = {
  signedUp: false,
  openedOn: null,
  breakAfter: null,
  workoutsUntil: 0,
};

export type Situation = {
  now: number;
  today: Day;
  signedUpAt: number | null;
  /** The day of your last workout if Home shows the Comeback card, else null */
  breakAfter: Day | null;
  /** Finished after `workoutsUntil`, the oldest first */
  workouts: {
    endedAt: number;
    /** 1 for your first workout */
    number: number;
    planned: boolean;
    comeback: boolean;
    goalReached: boolean;
  }[];
};

/**
 * What to count now. It looks at what is there instead of listening for it, so nothing is missed
 * when the phone closes the app, and nothing counts twice.
 */
export function countNew(
  { now, today, signedUpAt, breakAfter, workouts }: Situation,
  marks: Marks,
): { counted: Counted[]; marks: Marks } {
  const counted: Counted[] = [];
  if (!marks.signedUp && signedUpAt !== null) counted.push({ event: 'signed_up', at: signedUpAt });
  for (const { endedAt, number, planned, comeback, goalReached } of workouts) {
    counted.push({
      event: 'workout_finished',
      at: endedAt,
      properties: { number, planned, comeback, goal_reached: goalReached },
    });
  }
  if (marks.openedOn !== today) counted.push({ event: 'app_opened', at: now });
  if (breakAfter !== null && marks.breakAfter !== breakAfter) {
    counted.push({ event: 'comeback_shown', at: now });
  }
  return {
    counted,
    marks: {
      signedUp: marks.signedUp || signedUpAt !== null,
      openedOn: today,
      breakAfter: breakAfter ?? marks.breakAfter,
      workoutsUntil: workouts.at(-1)?.endedAt ?? marks.workoutsUntil,
    },
  };
}

// ───────────────────────── To PostHog ─────────────────────────
// How it wants them: https://posthog.com/docs/api/capture-v1

/** A UUID of version 7: the time, then 18 of the random hex characters. */
export function toUuid(at: number, random: string): string {
  const time = at.toString(16).padStart(12, '0');
  return [
    time.slice(0, 8),
    time.slice(8),
    `7${random.slice(0, 3)}`,
    `8${random.slice(3, 6)}`,
    random.slice(6, 18),
  ].join('-');
}

/** What we send. `who` is the random id of this phone. */
export const toBatch = (waiting: Waiting[], who: string, now: Date) => ({
  created_at: now.toISOString(),
  batch: waiting.map(({ uuid, event, at, properties }) => ({
    uuid,
    event,
    distinct_id: who,
    timestamp: new Date(at).toISOString(),
    // It shouldn't make a profile of you, or work out where you are.
    options: { process_person_profile: false },
    properties: { ...properties, $geoip_disable: true },
  })),
});

export type Results = Record<string, { result: string }>;

/**
 * What still has to be sent after an answer from PostHog. It keeps what it refuses out: sending
 * that again would only block the rest.
 */
export function stillWaiting(
  waiting: Waiting[],
  sent: Waiting[],
  status: number,
  results: Results = {},
): Waiting[] {
  if (status >= 500 || [404, 408, 429].includes(status)) return waiting;
  const done = new Set(
    sent.filter(({ uuid }) => results[uuid]?.result !== 'retry').map(({ uuid }) => uuid),
  );
  return waiting.filter(({ uuid }) => !done.has(uuid));
}
