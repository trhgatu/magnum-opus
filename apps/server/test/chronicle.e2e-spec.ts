import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  JournalEntryState,
  MemoryState,
  MoodLabel,
  type Prisma,
  ProjectLifecycleAction,
  ProjectLifecycleState,
} from '@repo/database';
import cookieParser from 'cookie-parser';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { CLOCK } from '../src/contexts/chronicle/application/ports/clock.port';
import { PrismaService } from '../src/infrastructure/database/prisma.service';
import { DomainExceptionFilter } from '../src/presentation/filters/domain-exception.filter';

// "Bây giờ" = 15/9/2026 10:00 giờ Việt Nam. Tháng 8 đã đóng, tháng 9 đang chạy.
const FIXED_NOW = new Date('2026-09-15T03:00:00.000Z');
const OWNER_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const day = (value: string) => new Date(`${value}T00:00:00.000Z`);

describe('Chronicle (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(CLOCK)
      .useValue({ now: () => new Date(FIXED_NOW) })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new DomainExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('reads a live week across two months with current permissions and no snapshot', async () => {
    const owner = await createOwner('weekly'),
      other = await createOwner('weekly-other');
    const url = '/chronicle/weeks/2026-08-31';
    const read = (token = owner.token, path = url) =>
      request(app.getHttpServer())
        .get(path)
        .set('Authorization', 'Bearer ' + token);
    await request(app.getHttpServer()).get(url).expect(401);
    for (const date of ['2026-09-01', '2026-09-21', '2026-02-30'])
      await read(owner.token, '/chronicle/weeks/' + date)
        .expect(400)
        .expect(({ body }) => expect(body.code).toBe('CHRONICLE_INVALID_WEEK'));
    await read(owner.token, url + '?section=invalid').expect(400);
    const start = '2026-08-30T17:00:00Z';
    const id = await createJournalEntry(owner.id, start, {
      mood: MoodLabel.CALM,
    });
    await createJournalEntry(owner.id, '2026-09-06T17:00:00Z', {});
    await createJournalEntry(owner.id, start, {
      state: JournalEntryState.DRAFT,
    });
    await createMemory(owner.id, start, MemoryState.TRASHED);
    await createMemory(owner.id, start, MemoryState.ACTIVE);
    await prisma.memory.create({
      data: {
        ownerId: owner.id,
        title: 'Past',
        content: 'Private',
        createdAt: new Date('2026-09-08'),
        occurredOn: day('2026-09-01'),
        occurredOnPrecision: 'DAY',
      },
    });
    await createProject(owner.id, [
      [ProjectLifecycleAction.START, 'NOT_STARTED', 'ACTIVE', '2026-08-10'],
      [ProjectLifecycleAction.COMPLETE, 'ACTIVE', 'COMPLETED', '2026-09-01'],
    ]);
    const { body } = await read().expect(200);
    expect(body).toMatchObject({
      journal: [{ id, mood: 'CALM', day: '2026-08-31' }],
      project: [{ activeAtStart: true, changes: [{ state: 'COMPLETED' }] }],
      memory: [{ savedDay: '2026-08-31' }, { occurredOn: '2026-09-01' }],
    });
    expect(JSON.stringify(body)).not.toContain('Private');
    expect((await read(other.token)).body).toMatchObject({
      journal: [],
      memory: [],
      project: [],
      habit: [],
      routine: [],
    });
    await prisma.journalEntry.update({
      where: { id },
      data: {
        state: 'TRASHED',
        stateBeforeTrash: 'SEALED',
        trashedAt: FIXED_NOW,
      },
    });
    expect((await read()).body.journal).toEqual([]);
    expect(
      await prisma.chronicleSnapshot.count({ where: { ownerId: owner.id } }),
    ).toBe(0);
  });
  it('uses each shared habit once and excludes future days and removed memberships', async () => {
    const owner = await createOwner('weekly-forge');
    const monday = '2026-09-14';
    const habitId = await createHabit(owner.id, {
      title: 'Read',
      createdOn: monday,
      schedule: { frequencyType: 'DAILY', frequencyDays: [] },
      checkInDays: [monday],
    });
    for (const title of ['Morning', 'Evening']) {
      const { id: routineId } = await prisma.routine.create({
        data: { ownerId: owner.id, title, createdOn: day(monday) },
      });
      await prisma.routineHabitMembership.create({
        data: {
          routineId,
          ownerId: owner.id,
          habitId,
          addedOn: day(monday),
          removedOn: title === 'Morning' ? day('2026-09-15') : null,
        },
      });
    }
    const get = () =>
      request(app.getHttpServer())
        .get('/chronicle/weeks/' + monday)
        .set('Authorization', 'Bearer ' + owner.token);
    const { body } = await get().expect(200);
    expect(body.habit).toMatchObject([
      { id: habitId, due: [monday, '2026-09-15'], checked: [monday] },
    ]);
    expect(body.routine).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Morning',
          sessions: [{ day: monday, habitIds: [habitId] }],
        }),
        expect.objectContaining({
          title: 'Evening',
          sessions: [
            { day: monday, habitIds: [habitId] },
            { day: '2026-09-15', habitIds: [habitId] },
          ],
        }),
      ]),
    );
    await prisma.habit.update({
      where: { id: habitId },
      data: {
        state: 'TRASHED',
        stateBeforeTrash: 'ACTIVE',
        trashedAt: FIXED_NOW,
      },
    });
    expect((await get()).body).toMatchObject({ habit: [], routine: [] });
  });
  it('requires authentication', async () => {
    await request(app.getHttpServer())
      .get('/chronicle/2026/8')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('rejects a non-numeric path segment before reaching the domain', async () => {
    const { token } = await createOwner('bad-path');

    await request(app.getHttpServer())
      .get('/chronicle/2026/august')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('rejects an invalid month with the domain error code', async () => {
    const { token } = await createOwner('invalid-month');

    const response = await request(app.getHttpServer())
      .get('/chronicle/2026/13')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.BAD_REQUEST);

    expect(response.body.code).toBe('CHRONICLE_INVALID_MONTH');
  });

  it("rejects a month after the owner's current month", async () => {
    const { token } = await createOwner('future');

    const response = await request(app.getHttpServer())
      .get('/chronicle/2026/10')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.BAD_REQUEST);

    expect(response.body.code).toBe('CHRONICLE_MONTH_IN_FUTURE');
  });

  it('summarizes a closed month in the owner time zone and freezes it in a snapshot', async () => {
    const owner = await createOwner('closed-month');
    const stranger = await createOwner('stranger');

    // Journal + Mood — mốc 2026-07-31T23:00Z là 06:00 ngày 1/8 giờ Việt
    // Nam, nên thuộc tháng 8 dù theo UTC vẫn là tháng 7.
    await createJournalEntry(owner.id, '2026-07-31T23:00:00.000Z', {
      mood: MoodLabel.CALM,
    });
    await createJournalEntry(owner.id, '2026-08-10T12:00:00.000Z', {
      mood: MoodLabel.SAD,
    });
    await createJournalEntry(owner.id, '2026-08-20T12:00:00.000Z', {
      mood: MoodLabel.SAD,
    });
    const laterTrashed = await createJournalEntry(
      owner.id,
      '2026-08-25T12:00:00.000Z',
      { mood: MoodLabel.CALM },
    );
    // Không được đếm: nháp, đã trash, đầu tháng 9 giờ Việt Nam, và của người khác.
    await createJournalEntry(owner.id, '2026-08-12T12:00:00.000Z', {
      state: JournalEntryState.DRAFT,
    });
    await createJournalEntry(owner.id, '2026-08-13T12:00:00.000Z', {
      state: JournalEntryState.TRASHED,
    });
    await createJournalEntry(owner.id, '2026-08-31T17:30:00.000Z', {
      mood: MoodLabel.JOYFUL,
    });
    await createJournalEntry(stranger.id, '2026-08-15T12:00:00.000Z', {
      mood: MoodLabel.ANGRY,
    });

    // Memory
    await createMemory(
      owner.id,
      '2026-08-05T12:00:00.000Z',
      MemoryState.ACTIVE,
    );
    await createMemory(
      owner.id,
      '2026-08-06T12:00:00.000Z',
      MemoryState.ACTIVE,
    );
    await createMemory(
      owner.id,
      '2026-08-07T12:00:00.000Z',
      MemoryState.TRASHED,
    );

    // Project — A đang chạy từ tháng 7 rồi hoàn thành trong tháng 8;
    // B bắt đầu rồi dừng trong tháng 8; C đã tạm dừng từ tháng 7.
    await createProject(owner.id, [
      [ProjectLifecycleAction.START, 'NOT_STARTED', 'ACTIVE', '2026-07-03'],
      [ProjectLifecycleAction.COMPLETE, 'ACTIVE', 'COMPLETED', '2026-08-15'],
    ]);
    await createProject(owner.id, [
      [ProjectLifecycleAction.START, 'NOT_STARTED', 'ACTIVE', '2026-08-02'],
      [ProjectLifecycleAction.STOP, 'ACTIVE', 'STOPPED', '2026-08-10'],
    ]);
    await createProject(owner.id, [
      [ProjectLifecycleAction.START, 'NOT_STARTED', 'ACTIVE', '2026-06-01'],
      [ProjectLifecycleAction.PAUSE, 'ACTIVE', 'PAUSED', '2026-07-20'],
    ]);

    const first = await request(app.getHttpServer())
      .get('/chronicle/2026/8')
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(HttpStatus.OK);

    expect(first.body).toMatchObject({
      year: 2026,
      month: 8,
      computedAt: FIXED_NOW.toISOString(),
      journal: { entryCount: 4 },
      mood: { dominantMood: 'CALM', distribution: { CALM: 2, SAD: 2 } },
      memory: { memoryCount: 2 },
      project: { activeCount: 2, completedCount: 1, stoppedCount: 1 },
    });
    expect(first.body).not.toHaveProperty('ownerId');

    const snapshot = await prisma.chronicleSnapshot.findUniqueOrThrow({
      where: {
        ownerId_periodType_periodKey: {
          ownerId: owner.id,
          periodType: 'MONTH',
          periodKey: '2026-08',
        },
      },
      include: { sections: true },
    });
    expect(snapshot.periodStart.toISOString()).toBe('2026-07-31T17:00:00.000Z');
    expect(snapshot.periodEnd.toISOString()).toBe('2026-08-31T17:00:00.000Z');
    expect(snapshot.sections.map((section) => section.module).sort()).toEqual([
      'habit',
      'journal',
      'memory',
      'mood',
      'project',
      'routine',
    ]);
    expect(
      Object.fromEntries(
        snapshot.sections.map((section) => [
          section.module,
          section.schemaVersion,
        ]),
      ),
    ).toEqual({
      habit: 2,
      journal: 1,
      memory: 1,
      mood: 1,
      project: 1,
      routine: 1,
    });

    // Đưa 1 bài tháng 8 vào thùng rác SAU lần xem đầu: tháng 8 đã đóng băng.
    await prisma.journalEntry.update({
      where: { id: laterTrashed },
      data: { state: JournalEntryState.TRASHED, trashedAt: FIXED_NOW },
    });

    const second = await request(app.getHttpServer())
      .get('/chronicle/2026/8')
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(HttpStatus.OK);

    expect(first.body.currentSealedJournalCount).toBe(4);
    expect(second.body).toEqual({
      ...first.body,
      currentSealedJournalCount: 3,
    });
  });

  it('compares late sealing by creation date without rewriting the snapshot', async () => {
    const owner = await createOwner('late-seal');
    const id = await createJournalEntry(owner.id, '2026-08-10T12:00:00.000Z', {
      state: JournalEntryState.DRAFT,
    });
    const read = () =>
      request(app.getHttpServer())
        .get('/chronicle/2026/8')
        .set('Authorization', 'Bearer ' + owner.token)
        .expect(HttpStatus.OK);
    const first = await read();
    expect(first.body).toMatchObject({
      journal: { entryCount: 0 },
      currentSealedJournalCount: 0,
    });
    await prisma.journalEntry.update({
      where: { id },
      data: { state: JournalEntryState.SEALED },
    });
    expect((await read()).body).toEqual({
      ...first.body,
      currentSealedJournalCount: 1,
    });
  });

  it('rebuilds habit and routine numbers of a closed month from Forge history', async () => {
    const owner = await createOwner('forge-history');

    // "Chạy bộ": hằng ngày từ 1/8, archive ngày 16/8 → chỉ 1–15 là ngày due,
    // check-in đủ cả 15 ngày.
    const running = await createHabit(owner.id, {
      title: 'Chạy bộ',
      createdOn: '2026-08-01',
      schedule: { frequencyType: 'DAILY', frequencyDays: [] },
      archivedOn: '2026-08-16',
      checkInDays: Array.from(
        { length: 15 },
        (_, index) => `2026-08-${String(index + 1).padStart(2, '0')}`,
      ),
    });
    // "Đọc sách": Thứ 2 hằng tuần (3, 10, 17, 24, 31/8), không check-in.
    const reading = await createHabit(owner.id, {
      title: 'Đọc sách',
      createdOn: '2026-07-01',
      schedule: { frequencyType: 'WEEKLY', frequencyDays: [1] },
    });
    // "Thuốc lá": bỏ từ 1/8, tái phạm 06:30 ngày 21/8 giờ Việt Nam.
    const smoking = await createHabit(owner.id, {
      title: 'Thuốc lá',
      createdOn: '2026-07-01',
      type: 'QUIT',
      quitStartedAt: '2026-08-01',
      relapsesAt: ['2026-08-20T23:30:00.000Z'],
    });

    // Routine gồm cả 2 Habit BUILD.
    const routine = await prisma.routine.create({
      data: {
        ownerId: owner.id,
        title: 'Buổi sáng',
        createdOn: day('2026-07-01'),
      },
      select: { id: true },
    });
    await prisma.routineHabitMembership.createMany({
      data: [
        {
          routineId: routine.id,
          habitId: running,
          ownerId: owner.id,
          addedOn: day('2026-08-01'),
        },
        {
          routineId: routine.id,
          habitId: reading,
          ownerId: owner.id,
          addedOn: day('2026-07-01'),
        },
      ],
    });

    const response = await request(app.getHttpServer())
      .get('/chronicle/2026/8')
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(HttpStatus.OK);

    // Habit: 15/15 + 0/5 = 15/20. Đọc sách chỉ có 5 ngày due → dưới ngưỡng
    // 7, không được xét "đều đặn nhất".
    expect(response.body.habit).toEqual({
      buildCompletionRate: 0.75,
      bestStreak: { habitId: running, habitTitle: 'Chạy bộ', days: 15 },
      mostConsistentHabit: {
        habitId: running,
        habitTitle: 'Chạy bộ',
        completionRate: 1,
      },
      quitHabits: [
        { habitId: smoking, habitTitle: 'Thuốc lá', daysSinceLastRelapse: 10 },
      ],
    });
    // Routine: 1–15/8 có buổi (Chạy bộ due), 3 và 10/8 thêm Đọc sách nên
    // không hoàn thành; 17, 24, 31/8 chỉ còn Đọc sách → không hoàn thành.
    // 18 buổi, 13 hoàn thành.
    expect(response.body.routine.completionRate).toBeCloseTo(13 / 18);
  });

  it('applies a mid-month schedule change to both Habit and Routine from its effective date', async () => {
    const owner = await createOwner('schedule');
    const habitId = await createHabit(owner.id, {
      title: 'Read',
      createdOn: '2026-08-01',
      schedule: { frequencyType: 'DAILY', frequencyDays: [] },
      checkInDays: ['2026-08-14', '2026-08-17', '2026-09-07'],
    });
    await prisma.habit.update({
      where: { id: habitId },
      data: { frequencyType: 'WEEKLY', frequencyDays: [1] },
    });
    await prisma.habitScheduleVersion.updateMany({
      where: { habitId, effectiveTo: null },
      data: { effectiveTo: day('2026-08-15') },
    });
    await prisma.habitScheduleVersion.create({
      data: {
        ownerId: owner.id,
        habitId,
        frequencyType: 'WEEKLY',
        frequencyDays: [1],
        effectiveFrom: day('2026-08-15'),
      },
    });
    const routine = await prisma.routine.create({
      data: {
        ownerId: owner.id,
        title: 'Morning',
        createdOn: day('2026-08-01'),
      },
    });
    await prisma.routineHabitMembership.create({
      data: {
        ownerId: owner.id,
        routineId: routine.id,
        habitId,
        addedOn: day('2026-08-01'),
      },
    });

    // August has 14 daily slots plus three Mondays. September has two Mondays by the 15th.
    for (const [month, rate] of [
      [8, 2 / 17],
      [9, 1 / 2],
    ] as const) {
      const { body } = await request(app.getHttpServer())
        .get(`/chronicle/2026/${month}`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(HttpStatus.OK);
      expect(body.habit.buildCompletionRate).toBeCloseTo(rate);
      expect(body.routine.completionRate).toBeCloseTo(rate);
    }
  });

  it('computes the current month live without storing a snapshot', async () => {
    const owner = await createOwner('current-month');
    await createJournalEntry(owner.id, '2026-09-02T12:00:00.000Z', {});

    const response = await request(app.getHttpServer())
      .get('/chronicle/2026/9')
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      year: 2026,
      month: 9,
      computedAt: FIXED_NOW.toISOString(),
      journal: { entryCount: 1 },
    });
    await expect(
      prisma.chronicleSnapshot.count({ where: { ownerId: owner.id } }),
    ).resolves.toBe(0);
  });

  it('returns zeros for a closed month without any data', async () => {
    const owner = await createOwner('empty-month');

    const response = await request(app.getHttpServer())
      .get('/chronicle/2020/1')
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      journal: { entryCount: 0 },
      memory: { memoryCount: 0 },
      mood: { dominantMood: null, distribution: {} },
      project: { activeCount: 0, completedCount: 0, stoppedCount: 0 },
    });
  });

  it('keeps adjacent monthly snapshots disjoint across a skipped midnight', async () => {
    const owner = await createOwner('asuncion', 'America/Asuncion');
    await createJournalEntry(owner.id, '2023-10-01T03:59:59.999Z', {
      mood: MoodLabel.CALM,
    });
    await createJournalEntry(owner.id, '2023-10-01T04:00:00.000Z', {
      mood: MoodLabel.SAD,
    });
    for (const [month, mood] of [
      [9, MoodLabel.CALM],
      [10, MoodLabel.SAD],
    ] as const) {
      const response = await request(app.getHttpServer())
        .get(`/chronicle/2023/${month}`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(HttpStatus.OK);
      expect(response.body.journal.entryCount).toBe(1);
      expect(response.body.mood.distribution).toEqual({ [mood]: 1 });
    }
  });

  it('counts five years of daily entries by local month including leap day', async () => {
    const owner = await createOwner('history', 'Asia/Kathmandu');
    const entries: Prisma.JournalEntryCreateManyInput[] = [];
    for (
      let ms = Date.parse('2020-12-31T18:15:00Z');
      ms < Date.parse('2025-12-31T18:15:00Z');
      ms += 86_400_000
    ) {
      entries.push({
        ownerId: owner.id,
        title: 'Daily',
        content: 'Entry',
        state: JournalEntryState.SEALED,
        createdAt: new Date(ms),
      });
    }
    await prisma.journalEntry.createMany({ data: entries });
    for (const [year, month, count] of [
      [2021, 1, 31],
      [2023, 2, 28],
      [2024, 2, 29],
      [2025, 12, 31],
      [2026, 1, 0],
    ]) {
      const response = await request(app.getHttpServer())
        .get(`/chronicle/${year}/${month}`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(HttpStatus.OK);
      expect(response.body.journal.entryCount).toBe(count);
    }
  });

  it('stores exactly one snapshot when the first views of a month race', async () => {
    const owner = await createOwner('race');
    await createJournalEntry(owner.id, '2026-07-10T12:00:00.000Z', {});

    const responses = await Promise.all(
      Array.from({ length: 4 }, () =>
        request(app.getHttpServer())
          .get('/chronicle/2026/7')
          .set('Authorization', `Bearer ${owner.token}`),
      ),
    );

    for (const response of responses) {
      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body.journal).toEqual({ entryCount: 1 });
    }
    await expect(
      prisma.chronicleSnapshot.count({ where: { ownerId: owner.id } }),
    ).resolves.toBe(1);
    await expect(
      prisma.chronicleSnapshotSection.count({
        where: { snapshot: { ownerId: owner.id } },
      }),
    ).resolves.toBe(6);
  });

  async function createOwner(
    label: string,
    timeZone = OWNER_TIME_ZONE,
  ): Promise<{ id: string; token: string }> {
    const suffix = `${Date.now()}` + Math.random().toString(16).slice(2);
    const email = `chronicle.${label}.${suffix}@example.com`;
    const password = 'chronicle-password-123';

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, username: `chronicle_${suffix}`, password })
      .expect(HttpStatus.CREATED);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(HttpStatus.OK);

    const user = await prisma.user.update({
      where: { email },
      data: { timeZone },
      select: { id: true },
    });

    return { id: user.id, token: login.body.accessToken as string };
  }

  async function createHabit(
    ownerId: string,
    options: {
      title: string;
      createdOn: string;
      type?: 'BUILD' | 'QUIT';
      schedule?: { frequencyType: 'DAILY' | 'WEEKLY'; frequencyDays: number[] };
      archivedOn?: string;
      checkInDays?: string[];
      quitStartedAt?: string;
      relapsesAt?: string[];
    },
  ): Promise<string> {
    const habit = await prisma.habit.create({
      data: {
        ownerId,
        title: options.title,
        type: options.type ?? 'BUILD',
        frequencyType: options.schedule?.frequencyType ?? null,
        frequencyDays: options.schedule?.frequencyDays ?? [],
        quitStartedAt: options.quitStartedAt
          ? day(options.quitStartedAt)
          : null,
        state: options.archivedOn === undefined ? 'ACTIVE' : 'ARCHIVED',
        createdOn: day(options.createdOn),
      },
      select: { id: true },
    });

    if (options.schedule) {
      await prisma.habitScheduleVersion.create({
        data: {
          habitId: habit.id,
          ownerId,
          frequencyType: options.schedule.frequencyType,
          frequencyDays: options.schedule.frequencyDays,
          effectiveFrom: day(options.createdOn),
        },
      });
    }

    if (options.archivedOn) {
      await prisma.habitLifecycleTransition.create({
        data: {
          habitId: habit.id,
          ownerId,
          action: 'ARCHIVED',
          effectiveOn: day(options.archivedOn),
          occurredAt: new Date(`${options.archivedOn}T05:00:00.000Z`),
        },
      });
    }

    if (options.checkInDays?.length) {
      await prisma.habitCheckIn.createMany({
        data: options.checkInDays.map((checkInDay) => ({
          habitId: habit.id,
          ownerId,
          date: day(checkInDay),
        })),
      });
    }

    if (options.relapsesAt?.length) {
      await prisma.habitRelapse.createMany({
        data: options.relapsesAt.map((occurredAt) => ({
          habitId: habit.id,
          ownerId,
          occurredAt: new Date(occurredAt),
        })),
      });
    }

    return habit.id;
  }

  async function createJournalEntry(
    ownerId: string,
    createdAt: string,
    options: { state?: JournalEntryState; mood?: MoodLabel },
  ): Promise<string> {
    const entry = await prisma.journalEntry.create({
      data: {
        ownerId,
        title: 'Entry',
        content: 'Content',
        state: options.state ?? JournalEntryState.SEALED,
        ...(options.state === JournalEntryState.TRASHED
          ? { stateBeforeTrash: JournalEntryState.SEALED, trashedAt: FIXED_NOW }
          : {}),
        createdAt: new Date(createdAt),
        ...(options.mood ? { mood: { create: { label: options.mood } } } : {}),
      },
      select: { id: true },
    });

    return entry.id;
  }

  async function createMemory(
    ownerId: string,
    createdAt: string,
    state: MemoryState,
  ): Promise<void> {
    await prisma.memory.create({
      data: {
        ownerId,
        title: 'Memory',
        content: 'Content',
        state,
        trashedAt: state === MemoryState.TRASHED ? FIXED_NOW : null,
        createdAt: new Date(createdAt),
      },
    });
  }

  async function createProject(
    ownerId: string,
    transitions: Array<
      [
        ProjectLifecycleAction,
        `${ProjectLifecycleState}`,
        `${ProjectLifecycleState}`,
        string,
      ]
    >,
  ): Promise<void> {
    const last = transitions[transitions.length - 1];

    await prisma.project.create({
      data: {
        ownerId,
        title: 'Project',
        lifecycleState: last[2],
        updatedAt: new Date(`${last[3]}T05:00:00.000Z`),
        transitions: {
          create: transitions.map(([action, fromState, toState, day]) => ({
            action,
            fromState,
            toState,
            occurredAt: new Date(`${day}T05:00:00.000Z`),
          })),
        },
      },
    });
  }
});
