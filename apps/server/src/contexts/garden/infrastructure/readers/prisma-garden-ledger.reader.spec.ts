import { PrismaGardenLedgerReader } from './prisma-garden-ledger.reader';

describe('PrismaGardenLedgerReader', () => {
  const gardenSubject = { findMany: jest.fn() };
  const memory = { findMany: jest.fn() };
  const habit = { findMany: jest.fn() };
  const gardenEntry = { findFirst: jest.fn(), groupBy: jest.fn() };
  const gardenLantern = { findMany: jest.fn() };
  const reader = new PrismaGardenLedgerReader({
    gardenSubject,
    habit,
    memory,
    gardenEntry,
    gardenLantern,
  } as never);

  it("reads the owner's visible lanterns with the day each was last lit", async () => {
    memory.findMany.mockResolvedValue([{ id: 'memory-2' }, { id: 'memory-1' }]);
    gardenEntry.groupBy.mockResolvedValue([
      {
        sourceRef: 'memory-1',
        _max: { occurredOn: new Date('2026-11-25T00:00:00.000Z') },
      },
    ]);
    gardenLantern.findMany.mockResolvedValue([
      {
        id: 'lantern-1',
        memoryId: 'memory-1',
        occurredOn: new Date('2018-08-01T00:00:00.000Z'),
        precision: 'MONTH',
      },
      {
        id: 'stale',
        memoryId: 'memory-3',
        occurredOn: null,
        precision: 'UNKNOWN',
      },
      {
        id: 'lantern-2',
        memoryId: 'memory-2',
        occurredOn: null,
        precision: 'UNKNOWN',
      },
    ]);

    await expect(
      reader.visibleLanternsOf('owner-id', '2026-11-25'),
    ).resolves.toEqual([
      {
        id: 'lantern-1',
        memoryId: 'memory-1',
        occurredOn: '2018-08-01',
        precision: 'MONTH',
        litOn: '2026-11-25',
      },
      {
        id: 'lantern-2',
        memoryId: 'memory-2',
        occurredOn: null,
        precision: 'UNKNOWN',
        litOn: null,
      },
    ]);
    expect(memory.findMany).toHaveBeenCalledWith({
      where: {
        ownerId: 'owner-id',
        state: 'ACTIVE',
        id: { in: ['memory-1', 'memory-3', 'memory-2'] },
      },
      select: { id: true },
    });
    expect(gardenEntry.groupBy).toHaveBeenCalledWith({
      by: ['sourceRef'],
      where: {
        ownerId: 'owner-id',
        kind: 'REFLECTED',
        occurredOn: { lte: new Date('2026-11-25T00:00:00.000Z') },
        sourceRef: { in: ['memory-1', 'memory-2'] },
      },
      _max: { occurredOn: true },
    });
    expect(gardenLantern.findMany).toHaveBeenCalledWith({
      where: { ownerId: 'owner-id', hiddenAt: null },
      orderBy: [
        { occurredOn: { sort: 'asc', nulls: 'first' } },
        { createdAt: 'asc' },
        { id: 'asc' },
      ],
      select: { id: true, memoryId: true, occurredOn: true, precision: true },
    });
  });

  it('skips the lit lookup for an owner without lanterns', async () => {
    gardenLantern.findMany.mockResolvedValue([]);
    gardenEntry.groupBy.mockClear();

    await expect(
      reader.visibleLanternsOf('owner-id', '2026-11-25'),
    ).resolves.toEqual([]);
    expect(gardenEntry.groupBy).not.toHaveBeenCalled();
  });

  it("reads the owner's latest reflection up to today", async () => {
    gardenEntry.findFirst.mockResolvedValue({
      occurredOn: new Date('2026-11-20T00:00:00.000Z'),
    });

    await expect(
      reader.lastReflectedOn('owner-id', '2026-11-23'),
    ).resolves.toBe('2026-11-20');
    expect(gardenEntry.findFirst).toHaveBeenCalledWith({
      where: {
        ownerId: 'owner-id',
        kind: 'REFLECTED',
        occurredOn: { lte: new Date('2026-11-23T00:00:00.000Z') },
      },
      orderBy: { occurredOn: 'desc' },
      select: { occurredOn: true },
    });
  });

  it('returns null for an owner who never reflected', async () => {
    gardenEntry.findFirst.mockResolvedValue(null);

    await expect(
      reader.lastReflectedOn('owner-id', '2026-11-23'),
    ).resolves.toBeNull();
  });

  it('denies stale trees even before the hide or delete event arrives', async () => {
    const plantedOn = new Date('2026-11-01');
    gardenSubject.findMany.mockResolvedValue([
      { subjectId: 'trashed', plantedOn, hiddenAt: null, entries: [] },
      { subjectId: 'deleted', plantedOn, hiddenAt: null, entries: [] },
      { subjectId: 'foreign', plantedOn, hiddenAt: null, entries: [] },
    ]);
    habit.findMany.mockResolvedValue([]);
    await expect(
      reader.visibleSubjectsOf('owner-id', '2026-11-16'),
    ).resolves.toEqual([]);
    expect(habit.findMany).toHaveBeenCalledWith({
      where: {
        ownerId: 'owner-id',
        id: { in: ['trashed', 'deleted', 'foreign'] },
        state: { in: ['ACTIVE', 'ARCHIVED'] },
      },
      select: { id: true },
    });
  });

  it("reads the owner's visible trees with their ledger in recorded order", async () => {
    habit.findMany.mockResolvedValue([{ id: 'habit-id' }]);
    gardenSubject.findMany.mockResolvedValue([
      {
        id: 'subject-id',
        subjectKind: 'HABIT',
        subjectId: 'habit-id',
        variant: 'BUILD',
        name: 'Gym',
        nameAtPlanting: 'Gym',
        hiddenAt: null,
        bedId: 'routine-id',
        bedName: 'Morning',
        simVersion: 1,
        plantedOn: new Date('2026-11-02T00:00:00.000Z'),
        entries: [
          {
            kind: 'RHYTHM_SET',
            occurredOn: new Date('2026-11-02T00:00:00.000Z'),
            mark: null,
            detail: { type: 'WEEKLY', days: [1, 5] },
          },
          {
            kind: 'TENDED',
            occurredOn: new Date('2026-11-06T00:00:00.000Z'),
            mark: null,
            detail: null,
          },
        ],
      },
    ]);

    const subjects = await reader.visibleSubjectsOf('owner-id', '2026-11-16');

    // Cây đang ẩn (nguồn ở Thùng rác) không vào vườn (BR-GDN-SB-007).
    expect(gardenSubject.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          ownerId: 'owner-id',
          plantedOn: { lte: new Date('2026-11-16T00:00:00.000Z') },
        },
        select: expect.objectContaining({
          bedId: true,
          bedName: true,
          hiddenAt: true,
          entries: expect.objectContaining({
            where: {
              OR: [
                { occurredOn: { lte: new Date('2026-11-16T00:00:00.000Z') } },
                { kind: { in: ['HIDDEN', 'SHOWN', 'RENAMED'] } },
              ],
            },
            orderBy: { sequence: 'asc' },
          }),
        }),
      }),
    );
    expect(subjects).toEqual([
      {
        id: 'subject-id',
        subjectKind: 'HABIT',
        subjectId: 'habit-id',
        variant: 'BUILD',
        name: 'Gym',
        nameAtPlanting: 'Gym',
        bed: { id: 'routine-id', name: 'Morning' },
        simVersion: 1,
        plantedOn: '2026-11-02',
        entries: [
          {
            kind: 'RHYTHM_SET',
            occurredOn: '2026-11-02',
            mark: null,
            detail: { type: 'WEEKLY', days: [1, 5] },
          },
          {
            kind: 'TENDED',
            occurredOn: '2026-11-06',
            mark: null,
            detail: null,
          },
        ],
      },
    ]);
  });
});
