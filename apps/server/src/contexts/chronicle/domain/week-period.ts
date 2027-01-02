import {
  addDays,
  calendarDayAt,
  calendarDayOf,
  calendarDayToDate,
  eachDay,
  isoWeekday,
} from './calendar-day';
import { zonedMidnightToInstant } from './value-objects/chronicle-period.value-object';

export function weekPeriod(from: string, timeZone: string, now: Date) {
  const today = calendarDayAt(now, timeZone);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(from) ||
    from < '1969-12-29' ||
    from > today ||
    isoWeekday(from) !== 1 ||
    calendarDayOf(calendarDayToDate(from)) !== from
  )
    return null;
  const endExclusive = addDays(from, 7);
  const to = today < endExclusive ? addDays(today, 1) : endExclusive;
  const boundary = (day: string) =>
    zonedMidnightToInstant(calendarDayToDate(day), timeZone);
  return {
    from,
    to,
    today,
    timeZone,
    endExclusive,
    asOf: now,
    days: eachDay(from, to),
    start: boundary(from),
    end: new Date(
      Math.min(boundary(endExclusive).getTime(), now.getTime() + 1),
    ),
  };
}
export type WeekPeriod = NonNullable<ReturnType<typeof weekPeriod>>;
