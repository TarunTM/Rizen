import { addDays, daysBetween, mondayOf, type Day } from '@/lib/date';

/**
 * Three seasons a year, for everybody at the same time. Each one starts on the first Monday of its
 * month, so no week is ever cut in two.
 */
const ARCS = [
  { month: '03', name: 'Summer Arc' },
  { month: '07', name: 'Monsoon Arc' },
  { month: '11', name: 'Winter Arc' },
] as const;

export type Season = {
  /** "Winter Arc" */
  name: string;
  /** The year it started in */
  year: number;
  /** The first and the last day that count */
  start: Day;
  end: Day;
};

/** The first Monday is the only one from the 1st to the 7th. */
const firstMonday = (year: number, month: string): Day => mondayOf(`${year}-${month}-07`);

export function seasonOf(day: Day): Season {
  const thisYear = Number(day.slice(0, 4));
  const starts = [thisYear - 1, thisYear, thisYear + 1].flatMap((year) =>
    ARCS.map(({ month, name }) => ({ name, year, start: firstMonday(year, month) })),
  );
  const index = starts.findLastIndex(({ start }) => start <= day);
  return { ...starts[index]!, end: addDays(starts[index + 1]!.start, -1) };
}

/** What it takes to get to the top. With less time left, your rank stays through the next season. */
const WEEKS_TO_THE_TOP = 12;

/** The season as it counts for you. `firstDay` is the day of your first workout, null without one. */
export function yourSeason(day: Day, firstDay: Day | null): Season {
  const season = seasonOf(day);
  if (firstDay === null) return season;

  const first = seasonOf(firstDay);
  if (daysBetween(firstDay, first.end) + 1 >= WEEKS_TO_THE_TOP * 7) return season;
  const second = seasonOf(addDays(first.end, 1));
  if (day < first.start || day > second.end) return season;
  return { ...season, start: first.start, end: second.end };
}

/** Every season you were in that is over, the newest first */
export function pastSeasons(today: Day, firstDay: Day | null): Season[] {
  if (firstDay === null) return [];
  const past: Season[] = [];
  let season = yourSeason(firstDay, firstDay);
  while (season.end < today) {
    // One that went on through the next season is called after that one.
    past.unshift({ ...seasonOf(season.end), start: season.start });
    season = yourSeason(addDays(season.end, 1), firstDay);
  }
  return past;
}

/** Weeks to go, with this one */
export const weeksLeft = ({ end }: Season, today: Day): number =>
  Math.ceil((daysBetween(today, end) + 1) / 7);
