import { weekPeriod } from './week-period';

describe('Chronicle week', () => {
  const now = new Date('2027-01-01T08:00:00Z');
  it('keeps the year boundary and clips open days at the owner clock', () => {
    const w = weekPeriod('2026-12-28', 'Asia/Bangkok', now);
    expect(w?.start.toISOString()).toBe('2026-12-27T17:00:00.000Z');
    expect(w?.days).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
    ]);
    expect(w?.endExclusive).toBe('2027-01-04');
  });
  it.each([
    ['2026-03-02', 167],
    ['2026-10-26', 169],
  ] as const)('uses independent midnight boundaries on %s', (date, hours) => {
    const w = weekPeriod(date, 'America/New_York', now)!;
    expect(w.days).toHaveLength(7);
    expect(w.end.getTime() - w.start.getTime()).toBe(hours * 3600000);
  });
  it.each(['2026-02-30', '2026-09-99', '2027-01-04', '2026-12-29', 'invalid'])(
    'rejects %s',
    (date) => expect(weekPeriod(date, 'UTC', now)).toBeNull(),
  );
});
