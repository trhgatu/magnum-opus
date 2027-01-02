import {
  isAliveOn,
  isDueOn,
  type HabitLifecycleEntry,
} from '@shared/domain/habit-schedule';
import { calendarDayOf, calendarDayToDate } from '../../domain/calendar-day';
import type { WeekPeriod } from '../../domain/week-period';
import type {
  WeekHabit,
  WeekRoutine,
} from '../section-data/weekly-section-data.type';
import type { HabitHistory } from './habit-month-summary';

export function weeklyHabits(
  histories: HabitHistory[],
  w: WeekPeriod,
): WeekHabit[] {
  return histories.flatMap<WeekHabit>((h) => {
    const { id, title } = h;
    if (h.type === 'QUIT') {
      const lastActive = w.days.filter((day) => isAliveOn(h, day)).at(-1);
      if (!lastActive || !h.quitStartedOn || lastActive < h.quitStartedOn)
        return [];
      const events = h.relapseDays.filter((day) => day <= lastActive);
      return [
        {
          id,
          title,
          due: [],
          checked: [],
          quit: {
            started: h.quitStartedOn,
            last: events.at(-1) ?? null,
            relapses: events.filter(
              (day) => day >= w.from && isAliveOn(h, day),
            ),
          },
        },
      ];
    }
    const due = w.days.filter((day) => isDueOn(h, day));
    const checked = w.days.filter((day) => h.checkInDays.has(day));
    return due.length || checked.length
      ? [{ id, title, due, checked, quit: null }]
      : [];
  });
}

interface RoutineRow {
  id: string;
  title: string;
  createdOn: Date;
  lifecycleTransitions: {
    action: HabitLifecycleEntry['action'];
    effectiveOn: Date;
  }[];
  membershipHistory: {
    habitId: string;
    addedOn: Date;
    removedOn: Date | null;
  }[];
}
export function weeklyRoutines(
  rows: RoutineRow[],
  w: WeekPeriod,
  due: ReadonlyMap<string, string[]>,
): WeekRoutine[] {
  return rows.flatMap((row) => {
    const routine = {
      createdOn: calendarDayOf(row.createdOn),
      lifecycle: row.lifecycleTransitions.map((t) => ({
        action: t.action,
        effectiveOn: calendarDayOf(t.effectiveOn),
      })),
    };
    const sessions = w.days.flatMap((day) => {
      if (!isAliveOn(routine, day)) return [];
      const date = calendarDayToDate(day);
      const habitIds = Array.from(
        new Set(
          row.membershipHistory
            .filter(
              (m) =>
                m.addedOn <= date &&
                (!m.removedOn || date < m.removedOn) &&
                due.get(m.habitId)?.includes(day),
            )
            .map((m) => m.habitId),
        ),
      ).sort();
      return habitIds.length ? [{ day, habitIds }] : [];
    });
    return sessions.length ? [{ id: row.id, title: row.title, sessions }] : [];
  });
}
