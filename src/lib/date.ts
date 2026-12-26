import { formatShort } from '@/lib/format';
import { WEEKDAYS } from '@/lib/week';

/**
 * A calendar day in the user's own time zone: "2026-12-31". As text it has no time that could
 * shift it, and it sorts in the right order.
 */
export type Day = string;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
/** "December" becomes "Dec". */
const short = (name = '') => name.slice(0, 3);

const twoDigits = (value: number) => String(value).padStart(2, '0');

export function toDay(date: Date): Day {
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

/** At noon, so switching to summer time can't push it into another day. */
export function toDate(day: Day): Date {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

/** The first moment of the day, in your own time zone */
export function startOfDay(day: Day): Date {
  const date = toDate(day);
  date.setHours(0, 0, 0, 0);
  return date;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * For counting days. In UTC every one of them has 24 hours, so summer time doesn't matter. It is
 * also a lot faster than the user's own time zone: the streak counts through years of days.
 */
const toUtc = (day: Day) =>
  Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8)));

export function addDays(day: Day, count: number): Day {
  return new Date(toUtc(day) + count * DAY_MS).toISOString().slice(0, 10);
}

/** How many days `to` lies after `from` */
export function daysBetween(from: Day, to: Day): number {
  return (toUtc(to) - toUtc(from)) / DAY_MS;
}

/** 0 = Monday to 6 = Sunday, as in the database. JavaScript's own getDay() starts on Sunday. */
export function weekdayOf(day: Day): number {
  return (new Date(toUtc(day)).getUTCDay() + 6) % 7;
}

/** The Monday that starts the week of this day */
export function mondayOf(day: Day): Day {
  return addDays(day, -weekdayOf(day));
}

/** "Mon 17 May", and "Mon 17 May 2025" if it was another year. */
export function formatDay(day: Day, today: Day): string {
  const year = day.slice(0, 4) === today.slice(0, 4) ? '' : ` ${day.slice(0, 4)}`;
  return `${short(WEEKDAYS[weekdayOf(day)])} ${formatDate(day)}${year}`;
}

/** A day in the past, on its own: "Today", "Yesterday", "Mon 17 May" */
export function formatPastDay(day: Day, today: Day): string {
  if (day === today) return 'Today';
  return day === addDays(today, -1) ? 'Yesterday' : formatDay(day, today);
}

/** "17 May" */
export function formatDate(day: Day): string {
  const date = toDate(day);
  return `${date.getDate()} ${short(MONTHS[date.getMonth()])}`;
}

/** "31 Dec 2026", for something that may be years ago */
export function formatFullDate(day: Day): string {
  return `${formatDate(day)} ${day.slice(0, 4)}`;
}

/** "Saturday 26 December" */
export function formatLongDay(day: Day): string {
  const date = toDate(day);
  return `${WEEKDAYS[weekdayOf(day)]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** "December 2026" */
export function formatMonth(day: Day): string {
  const date = toDate(day);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** A day in the week ahead, for the middle of a sentence: "tomorrow", "on Monday" */
export function formatComingDay(day: Day, today: Day): string {
  return day === addDays(today, 1) ? 'tomorrow' : `on ${WEEKDAYS[weekdayOf(day)]}`;
}

/** "9:12 AM" */
export function formatTime(date: Date): string {
  const hours = date.getHours();
  return `${hours % 12 || 12}:${twoDigits(date.getMinutes())} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** A moment in the past, for the middle of a sentence: "yesterday at 6:40 PM" */
export function formatMoment(date: Date, now: Date): string {
  const day = toDay(date);
  const today = toDay(now);
  const when =
    day === today
      ? 'today'
      : day === addDays(today, -1)
        ? 'yesterday'
        : `on ${formatDay(day, today)}`;
  return `${when} at ${formatTime(date)}`;
}

/** A running clock: "0:42", "52:18", "1:04:09" */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = twoDigits(total % 60);
  return hours > 0 ? `${hours}:${twoDigits(minutes)}:${seconds}` : `${minutes}:${seconds}`;
}

/** A length of time in words: "42 min", "1 h 5 min". Less than a minute counts as one. */
export function formatDuration(ms: number): string {
  const total = Math.max(1, Math.round(ms / 60_000));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

/** A long time in hours only: "0.7", "9.5", "128" */
export function formatHours(ms: number): string {
  const hours = ms / 3_600_000;
  return hours < 9.95 ? String(Math.round(hours * 10) / 10) : formatShort(hours);
}
