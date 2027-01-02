import { weekPeriod } from '../../domain/week-period';
import type { HabitHistory } from './habit-month-summary';
import { weeklyHabits, weeklyRoutines } from './forge-week-summary';

describe('weekly Forge summary', () => {
  const week = weekPeriod(
    '2026-12-28',
    'Asia/Bangkok',
    new Date('2027-01-01T08:00:00Z'),
  )!;
  const base: HabitHistory = {
    id: 'h',
    title: 'Read',
    type: 'BUILD',
    createdOn: week.from,
    lifecycle: [],
    schedules: [
      {
        frequencyType: 'DAILY',
        frequencyDays: [],
        effectiveFrom: week.from,
        effectiveTo: '2026-12-30',
      },
      {
        frequencyType: 'WEEKLY',
        frequencyDays: [3, 5],
        effectiveFrom: '2026-12-30',
        effectiveTo: null,
      },
    ],
    checkInDays: new Set(['2026-12-31']),
    quitStartedOn: null,
    relapseDays: [],
  };
  it('keeps off-schedule checks separate when a schedule changes midweek', () => {
    expect(weeklyHabits([base], week)[0]).toMatchObject({
      due: ['2026-12-28', '2026-12-29', '2026-12-30', '2027-01-01'],
      checked: ['2026-12-31'],
      quit: null,
    });
  });
  it('keeps the previous relapse without counting it this week', () => {
    const quit: HabitHistory = {
      ...base,
      type: 'QUIT',
      createdOn: '2026-12-01',
      schedules: [],
      quitStartedOn: '2026-12-01',
      relapseDays: ['2026-12-25'],
    };
    expect(weeklyHabits([quit], week)[0]).toMatchObject({
      due: [],
      checked: [],
      quit: { last: '2026-12-25', relapses: [] },
    });
  });
  it('excludes the removal date from routine membership', () => {
    const rows = [
      {
        id: 'r',
        title: 'Morning',
        createdOn: new Date(week.from),
        lifecycleTransitions: [],
        membershipHistory: [
          {
            habitId: 'h',
            addedOn: new Date('2026-12-29'),
            removedOn: new Date('2026-12-30'),
          },
        ],
      },
    ];
    expect(
      weeklyRoutines(rows, week, new Map([['h', week.days]]))[0]?.sessions,
    ).toEqual([{ day: '2026-12-29', habitIds: ['h'] }]);
  });
});
