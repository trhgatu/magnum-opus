import { PrismaTimelineReader } from './prisma-timeline.reader';

describe('PrismaTimelineReader', () => {
  const query = jest.fn();
  const count = jest.fn();
  const reader = new PrismaTimelineReader({
    $queryRaw: query,
    reflectionTimelineEntry: { count },
    $transaction: (operations: Promise<unknown>[]) => Promise.all(operations),
  } as never);

  it('binds owner and pagination and preserves totals beyond the last page', async () => {
    query.mockResolvedValue([]);
    count.mockResolvedValue(4);
    await expect(
      reader.findAllForOwner('owner', { skip: 20, take: 10 }),
    ).resolves.toEqual({ entries: [], total: 4 });
    expect(query).toHaveBeenCalledWith(expect.any(Array), 'owner', 10, 20);
    expect(count).toHaveBeenCalledWith({ where: { ownerId: 'owner' } });
  });

  it('keeps query order and distinguishes undated memories from missing sources', async () => {
    const calendarDate = new Date('2024-08-01');
    query.mockResolvedValue([
      { id: 'month', calendarDate, precision: 'MONTH' },
      { id: 'hidden', calendarDate: null, precision: null },
      { id: 'unknown', calendarDate: null, precision: 'UNKNOWN' },
    ]);
    count.mockResolvedValue(3);
    const { entries } = await reader.findAllForOwner('owner', {
      skip: 0,
      take: 3,
    });
    expect(entries).toEqual([
      { id: 'month', memoryDate: { value: calendarDate, precision: 'MONTH' } },
      { id: 'hidden', memoryDate: null },
      { id: 'unknown', memoryDate: { value: null, precision: 'UNKNOWN' } },
    ]);
  });
});
