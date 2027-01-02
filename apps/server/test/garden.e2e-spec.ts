import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { GardenResponse } from '@repo/contracts';
import cookieParser from 'cookie-parser';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { gardenLight } from '../src/contexts/garden/domain/garden-light';
import { weekStartOf } from '../src/contexts/garden/domain/garden-week';
import { PrismaService } from '../src/infrastructure/database/prisma.service';
import {
  addDays,
  calendarDayAt,
  calendarDayOf,
  calendarDayToDate,
} from '../src/shared/domain/calendar-day';
import { DomainExceptionFilter } from '../src/presentation/filters/domain-exception.filter';

// Thời gian chờ mỗi test phải dài hơn hạn chờ 10s của `eventually`.
jest.setTimeout(20_000);

// Garden ghi sổ qua outbox, chạy nền: chờ tới khi điều kiện đúng.
const eventually = async <T>(
  read: () => Promise<T>,
  done: (value: T) => boolean,
): Promise<T> => {
  const deadline = Date.now() + 10_000;
  for (;;) {
    const value = await read();
    if (done(value) || Date.now() > deadline) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
};

describe('Garden ledger (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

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

    token = await registerAndLogin();
  });

  afterAll(async () => {
    await app?.close();
  });

  const subjectOf = (habitId: string) =>
    prisma.gardenSubject.findUnique({
      where: {
        subjectKind_subjectId: { subjectKind: 'HABIT', subjectId: habitId },
      },
    });

  it('plants a QUIT Habit on its quit start day', async () => {
    const created = await request(app.getHttpServer())
      .post('/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Quit sugar',
        type: 'QUIT',
        quitStartedAt: '2026-11-01',
      })
      .expect(HttpStatus.CREATED);
    const habitId = created.body.id as string;

    const subject = await eventually(
      () => subjectOf(habitId),
      (row) => row !== null,
    );

    expect(subject).toMatchObject({
      ownerId: expect.any(String),
      variant: 'QUIT',
      nameAtPlanting: 'Quit sugar',
      simVersion: 1,
      plantedOn: new Date('2026-11-01T00:00:00.000Z'),
    });
  });

  it('uproots the subject when its Habit is deleted permanently', async () => {
    const created = await request(app.getHttpServer())
      .post('/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Created by mistake',
        type: 'BUILD',
        frequencyType: 'DAILY',
        frequencyDays: [],
      })
      .expect(HttpStatus.CREATED);
    const habitId = created.body.id as string;
    expect(
      await eventually(
        () => subjectOf(habitId),
        (row) => row !== null,
      ),
    ).toMatchObject({ variant: 'BUILD' });

    await request(app.getHttpServer())
      .patch(`/habits/${habitId}/trash`)
      .set('Authorization', `Bearer ${token}`)
      .send({ expectedRevision: 1 })
      .expect(HttpStatus.OK);
    await request(app.getHttpServer())
      .delete(`/habits/${habitId}`)
      .query({ expectedRevision: 2 })
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.NO_CONTENT);

    expect(
      await eventually(
        () => subjectOf(habitId),
        (row) => row === null,
      ),
    ).toBeNull();
  });

  it('records a check-in as TENDED and its undo as UNTENDED', async () => {
    const habitId = await createPlantedBuildHabit('Morning walk');

    const checkIn = await request(app.getHttpServer())
      .put(`/habits/${habitId}/check-ins/today`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);
    // Check-in lần hai cùng ngày không ghi thêm dòng sổ nào.
    await request(app.getHttpServer())
      .put(`/habits/${habitId}/check-ins/today`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);
    await request(app.getHttpServer())
      .delete(`/habits/${habitId}/check-ins/today`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.NO_CONTENT);
    // Không còn gì để rút lại: không ghi thêm.
    await request(app.getHttpServer())
      .delete(`/habits/${habitId}/check-ins/today`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.NO_CONTENT);

    const occurredOn = new Date(`${checkIn.body.date as string}T00:00:00.000Z`);
    const entries = await eventually(
      () => entriesOf(habitId),
      (rows) => rows.length >= 2,
    );
    expect(
      entries.map(({ kind, occurredOn }) => ({ kind, occurredOn })),
    ).toEqual([
      { kind: 'TENDED', occurredOn },
      { kind: 'UNTENDED', occurredOn },
    ]);
  });

  it('removes the entries together with an uprooted subject', async () => {
    const habitId = await createPlantedBuildHabit('Short-lived');
    await request(app.getHttpServer())
      .put(`/habits/${habitId}/check-ins/today`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);
    const [entry] = await eventually(
      () => entriesOf(habitId),
      (rows) => rows.length === 1,
    );

    await request(app.getHttpServer())
      .patch(`/habits/${habitId}/trash`)
      .set('Authorization', `Bearer ${token}`)
      .send({ expectedRevision: 1 })
      .expect(HttpStatus.OK);
    await request(app.getHttpServer())
      .delete(`/habits/${habitId}`)
      .query({ expectedRevision: 2 })
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.NO_CONTENT);
    await eventually(
      () => subjectOf(habitId),
      (row) => row === null,
    );

    expect(entry).toBeDefined();
    expect(
      await prisma.gardenEntry.findUnique({ where: { id: entry.id } }),
    ).toBeNull();
  });

  it("records each relapse as a SCAR on the owner's day", async () => {
    const habitId = await createPlantedQuitHabit('Quit coffee', '2026-11-01');

    const relapse = await request(app.getHttpServer())
      .post(`/habits/${habitId}/relapses`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.CREATED);
    await request(app.getHttpServer())
      .post(`/habits/${habitId}/relapses`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.CREATED);

    const { ownerId } = (await subjectOf(habitId))!;
    const { timeZone } = await prisma.user.findUniqueOrThrow({
      where: { id: ownerId },
      select: { timeZone: true },
    });
    const occurredOn = calendarDayToDate(
      calendarDayAt(new Date(relapse.body.occurredAt as string), timeZone),
    );
    // Sổ ghi đủ từng lần; gộp một sẹo mỗi tuần là việc của lúc diễn giải.
    const entries = await eventually(
      () => entriesOf(habitId),
      (rows) => rows.length >= 2,
    );
    expect(
      entries.map(({ kind, mark, occurredOn }) => ({ kind, mark, occurredOn })),
    ).toEqual([
      { kind: 'MARKED', mark: 'SCAR', occurredOn },
      { kind: 'MARKED', mark: 'SCAR', occurredOn },
    ]);
  });

  it('records the schedule of a BUILD Habit, then each change, as RHYTHM_SET', async () => {
    const created = await request(app.getHttpServer())
      .post('/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Gym',
        type: 'BUILD',
        frequencyType: 'WEEKLY',
        frequencyDays: [5, 1],
      })
      .expect(HttpStatus.CREATED);
    const habitId = created.body.id as string;

    await request(app.getHttpServer())
      .put(`/habits/${habitId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Gym',
        description: null,
        frequencyType: 'DAILY',
        frequencyDays: [],
        expectedRevision: 1,
      })
      .expect(HttpStatus.OK);

    const rhythms = await eventually(
      () => rhythmsOf(habitId),
      (rows) => rows.length >= 2,
    );
    // Tạo và đổi lịch cùng ngày gieo: cả hai nhịp có hiệu lực từ ngày đó.
    // recordedAt có thể trùng mili giây nên không so thứ tự.
    const plantedOn = (await subjectOf(habitId))?.plantedOn;
    const seen = rhythms.map(({ detail, mark, occurredOn }) => ({
      detail,
      mark,
      occurredOn,
    }));
    expect(seen).toHaveLength(2);
    expect(seen).toEqual(
      expect.arrayContaining([
        {
          detail: { type: 'WEEKLY', days: [1, 5] },
          mark: null,
          occurredOn: plantedOn,
        },
        {
          detail: { type: 'DAILY', days: [] },
          mark: null,
          occurredOn: plantedOn,
        },
      ]),
    );
  });

  it('records archive as RESTED and restore as RESUMED', async () => {
    const habitId = await createPlantedBuildHabit('Evening read');

    await patchHabit(habitId, 'archive', 1);
    await patchHabit(habitId, 'restore', 2);

    const entries = await eventually(
      () => entriesOf(habitId),
      (rows) => rows.length >= 2,
    );
    expect(entries.map(({ kind }) => kind)).toEqual(['RESTED', 'RESUMED']);
  });

  it('hides the tree while its Habit is in Trash', async () => {
    const habitId = await createPlantedBuildHabit('Maybe later');

    await patchHabit(habitId, 'trash', 1);
    const hidden = await eventually(
      () => subjectOf(habitId),
      (row) => row?.hiddenAt != null,
    );
    expect(hidden?.hiddenAt).toBeInstanceOf(Date);

    await patchHabit(habitId, 'untrash', 2);
    const shown = await eventually(
      () => subjectOf(habitId),
      (row) => row?.hiddenAt === null,
    );
    expect(shown?.hiddenAt).toBeNull();
    // Trash từ ACTIVE là nghỉ (kèm HIDDEN), khôi phục là mọc tiếp (kèm SHOWN); sổ không bị xóa.
    const kinds = (
      await eventually(
        () => entriesOf(habitId),
        (rows) => rows.length >= 4,
      )
    ).map(({ kind }) => kind);
    expect(kinds).toHaveLength(4);
    expect(kinds).toEqual(
      expect.arrayContaining(['HIDDEN', 'RESTED', 'SHOWN', 'RESUMED']),
    );
  });

  it('renames and replants a QUIT Habit as it is edited', async () => {
    const habitId = await createPlantedQuitHabit('Quit gaming', '2026-11-01');

    // Chỉ sửa tên thì cây giữ ngày gieo.
    await request(app.getHttpServer())
      .put(`/habits/${habitId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Quit video games',
        description: null,
        quitStartedAt: '2026-11-01',
        expectedRevision: 1,
      })
      .expect(HttpStatus.OK);
    await request(app.getHttpServer())
      .put(`/habits/${habitId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Quit video games',
        description: null,
        quitStartedAt: '2026-11-05',
        expectedRevision: 2,
      })
      .expect(HttpStatus.OK);

    const subject = await eventually(
      () => subjectOf(habitId),
      (row) => row?.plantedOn.toISOString() === '2026-11-05T00:00:00.000Z',
    );
    expect(subject).toMatchObject({
      plantedOn: new Date('2026-11-05T00:00:00.000Z'),
      nameAtPlanting: 'Quit gaming',
      // Cây đổi tên theo Habit; tên lúc gieo giữ nguyên (Q-GDN-10).
      name: 'Quit video games',
    });
    const history = await eventually(
      () => entriesOf(habitId),
      (rows) => rows.some((row) => row.kind === 'RENAMED'),
    );
    expect(history.filter((row) => row.kind === 'RENAMED')).toMatchObject([
      { detail: { name: 'Quit video games' } },
    ]);
  });

  // BR-GDN-008: cây vào luống ở lần đầu Habit vào một Routine rồi ở yên đó.
  it('puts a tree in the bed of the first Routine its Habit joins', async () => {
    const habitId = await createPlantedBuildHabit('Stretch');
    const routine = async (title: string) =>
      (
        await request(app.getHttpServer())
          .post('/routines')
          .set('Authorization', `Bearer ${token}`)
          .send({ title })
          .expect(HttpStatus.CREATED)
      ).body.id as string;
    const first = await routine('Buổi sáng');
    const second = await routine('Buổi tối');

    for (const routineId of [first, second]) {
      await request(app.getHttpServer())
        .post(`/routines/${routineId}/habits`)
        .set('Authorization', `Bearer ${token}`)
        .send({ habitId, expectedRevision: 1 })
        .expect(HttpStatus.CREATED);
    }

    const subject = await eventually(
      () => subjectOf(habitId),
      (row) => row?.bedId != null,
    );
    expect(subject).toMatchObject({ bedId: first, bedName: 'Buổi sáng' });
  });

  // BA §7.4: niêm phong một trang là một lần nhìn lại; vườn sáng tỏ nhất hôm đó.
  it('lights the garden when a journal entry is sealed', async () => {
    const entry = await request(app.getHttpServer())
      .post('/journal/entries')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Hôm nay', content: 'Một ngày đáng nhớ.' })
      .expect(HttpStatus.CREATED);
    await request(app.getHttpServer())
      .patch(`/journal/entries/${entry.body.id as string}/seal`)
      .set('Authorization', `Bearer ${token}`)
      .send({ expectedRevision: 1 })
      .expect(HttpStatus.OK);

    const reflected = await eventually(
      () =>
        prisma.gardenEntry.findFirst({
          where: { kind: 'REFLECTED', sourceRef: entry.body.id as string },
        }),
      (row) => row !== null,
    );
    expect(reflected).toMatchObject({ subjectId: null });

    const garden = await request(app.getHttpServer())
      .get('/garden')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);
    // Tính từ ngày đã ghi và hôm nay trong response: niêm phong sát nửa đêm
    // thì hai mốc có thể khác ngày.
    expect(garden.body.light).toBe(
      gardenLight(
        calendarDayOf(reflected!.occurredOn),
        garden.body.today as string,
      ),
    );
    expect(garden.body.light).toBeGreaterThan(0.9);
  });

  it('hangs, moves, hides and removes the lantern of a memory', async () => {
    const created = await request(app.getHttpServer())
      .post('/memories')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Mùa hè ở quê',
        content: 'Ngồi dưới gốc nhãn.',
        occurredOn: '2018-08-01',
        occurredOnPrecision: 'MONTH',
      })
      .expect(HttpStatus.CREATED);
    const memoryId = created.body.id as string;
    const lanternOf = () =>
      prisma.gardenLantern.findUnique({ where: { memoryId } });
    const lanternsInGarden = async () =>
      (
        await request(app.getHttpServer())
          .get('/garden')
          .set('Authorization', `Bearer ${token}`)
          .expect(HttpStatus.OK)
      ).body.lanterns as { memoryId: string; placedOn: string | null }[];

    await eventually(lanternOf, (row) => row !== null);
    expect(await lanternsInGarden()).toContainEqual(
      expect.objectContaining({
        memoryId,
        occurredOn: '2018-08-01',
        precision: 'MONTH',
        placedOn: '2018-08-15',
      }),
    );

    await request(app.getHttpServer())
      .put(`/memories/${memoryId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Mùa hè ở quê',
        content: 'Ngồi dưới gốc nhãn.',
        occurredOn: null,
        occurredOnPrecision: 'UNKNOWN',
        expectedRevision: 1,
      })
      .expect(HttpStatus.OK);
    const moved = await eventually(
      lanternOf,
      (row) => row?.precision === 'UNKNOWN',
    );
    expect(moved).toMatchObject({ occurredOn: null, hiddenAt: null });

    await request(app.getHttpServer())
      .patch(`/memories/${memoryId}/trash`)
      .set('Authorization', `Bearer ${token}`)
      .send({ expectedRevision: 2 })
      .expect(HttpStatus.OK);
    await eventually(lanternOf, (row) => row?.hiddenAt != null);
    expect(
      (await lanternsInGarden()).some((l) => l.memoryId === memoryId),
    ).toBe(false);

    await request(app.getHttpServer())
      .delete(`/memories/${memoryId}`)
      .query({ expectedRevision: 3 })
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.NO_CONTENT);
    expect(await eventually(lanternOf, (row) => row === null)).toBeNull();
  });

  it('checks current Memory access even when the lantern projection is stale', async () => {
    const api = request(app.getHttpServer());
    const owner = 'Bearer ' + (await registerAndLogin());
    const other = 'Bearer ' + (await registerAndLogin());
    const source = {
      title: 'Summer',
      content: 'Under the tree',
      occurredOn: '2018-08-01',
      occurredOnPrecision: 'MONTH',
    };
    const created = await api
      .post('/memories')
      .set('Authorization', owner)
      .send(source)
      .expect(HttpStatus.CREATED);
    const memoryId = created.body.id as string;
    const path = '/memories/' + memoryId;
    const lantern = () =>
      prisma.gardenLantern.findUnique({ where: { memoryId } });
    const original = await eventually(lantern, (row) => row !== null);
    expect(original).not.toBeNull();
    const check = async (auth: string, visible: boolean) => {
      for (const url of ['/garden', '/garden?at=2020-01-01']) {
        const { body } = await api
          .get(url)
          .set('Authorization', auth)
          .expect(HttpStatus.OK);
        expect(body.lanterns).toEqual(
          visible
            ? [
                expect.objectContaining({
                  memoryId,
                  occurredOn: source.occurredOn,
                  precision: 'MONTH',
                }),
              ]
            : [],
        );
      }
    };
    const transition = (action: string, expectedRevision: number) =>
      api
        .patch(path + '/' + action)
        .set('Authorization', owner)
        .send({ expectedRevision })
        .expect(HttpStatus.OK);
    await check(owner, true);
    await check(other, false);
    await api
      .get(path)
      .set('Authorization', other)
      .expect(HttpStatus.NOT_FOUND);
    await transition('trash', 1);
    expect(
      (await eventually(lantern, (row) => row?.hiddenAt != null))?.hiddenAt,
    ).toBeInstanceOf(Date);
    // Reproduce a lagging projection deterministically, without racing the publisher.
    await prisma.gardenLantern.update({
      where: { memoryId },
      data: { hiddenAt: null },
    });
    await check(owner, false);
    await transition('restore', 2);
    const restored = await api
      .get(path)
      .set('Authorization', owner)
      .expect(HttpStatus.OK);
    expect(restored.body).toMatchObject(source);
    await check(owner, true);
    await transition('trash', 3);
    await api
      .delete(path)
      .query({ expectedRevision: 4 })
      .set('Authorization', owner)
      .expect(HttpStatus.NO_CONTENT);
    expect(await eventually(lantern, (row) => row === null)).toBeNull();
    // A delayed projection must not revive a permanently deleted source.
    await prisma.gardenLantern.create({ data: original! });
    try {
      await check(owner, false);
      await check(other, false);
    } finally {
      await prisma.gardenLantern.delete({ where: { memoryId } });
    }
  });

  it('serves the garden as weekly series and leaves trashed trees out', async () => {
    const tendedId = await createPlantedBuildHabit('Read a page');
    const checkIn = await request(app.getHttpServer())
      .put(`/habits/${tendedId}/check-ins/today`)
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);
    const trashedId = await createPlantedBuildHabit('Hidden for now');
    await patchHabit(trashedId, 'trash', 1);
    await eventually(
      () => subjectOf(trashedId),
      (row) => row?.hiddenAt != null,
    );
    // Chờ nhịp đầu tiên và lần chăm vào sổ rồi mới đọc vườn.
    await eventually(
      () => entriesOf(tendedId),
      (rows) => rows.length >= 1,
    );
    await eventually(
      () => rhythmsOf(tendedId),
      (rows) => rows.length >= 1,
    );

    const garden = await request(app.getHttpServer())
      .get('/garden')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);

    // Các ngày lấy ở những thời điểm khác nhau có thể vắt qua nửa đêm của
    // owner: chỉ so tuần chứa ngày check-in, không so ngày tuyệt đối.
    const checkedOn = checkIn.body.date as string;
    expect(garden.body.today >= checkedOn).toBe(true);
    const trees = garden.body.trees as {
      subjectId: string;
      plantedOn: string;
      weeks: { start: string; status: string; scarred: boolean }[];
    }[];
    expect(trees.map((tree) => tree.subjectId)).toContain(tendedId);
    expect(trees.map((tree) => tree.subjectId)).not.toContain(trashedId);
    const tree = trees.find((candidate) => candidate.subjectId === tendedId);
    expect(tree).toMatchObject({
      variant: 'BUILD',
      name: 'Read a page',
      weeds: 0,
    });
    expect(tree!.plantedOn <= checkedOn).toBe(true);
    expect(
      tree!.weeks.find((week) => week.start === weekStartOf(checkedOn)),
    ).toEqual({
      start: weekStartOf(checkedOn),
      status: 'CARED',
      scarred: false,
    });
  });

  it('keeps a shared Habit check-in consistent across Today, Chronicle and Garden', async () => {
    const auth = `Bearer ${await registerAndLogin()}`;
    const api = request(app.getHttpServer());
    const read = (path: string) =>
      api.get(path).set('Authorization', auth).expect(HttpStatus.OK);
    const habit = await api
      .post('/habits')
      .set('Authorization', auth)
      .send({
        title: 'Walk',
        type: 'BUILD',
        frequencyType: 'DAILY',
        frequencyDays: [],
      })
      .expect(HttpStatus.CREATED);
    const id = habit.body.id as string;
    const joinRoutine = async (title: string) => {
      const routine = await api
        .post('/routines')
        .set('Authorization', auth)
        .send({ title })
        .expect(HttpStatus.CREATED);
      await api
        .post(`/routines/${routine.body.id}/habits`)
        .set('Authorization', auth)
        .send({ habitId: id, expectedRevision: 1 })
        .expect(HttpStatus.CREATED);
      return routine.body.id as string;
    };
    const routineIds = [
      await joinRoutine('Morning'),
      await joinRoutine('Evening'),
    ];
    const tree = async () => {
      const garden: GardenResponse = (await read('/garden')).body;
      return garden.trees.find((item) => item.subjectId === id);
    };
    const assertProgress = async (checkedIn: boolean) => {
      const { body: today } = await read('/forge/today');
      expect(today.routines).toHaveLength(2);
      for (const routineId of routineIds) {
        expect(today.routines).toContainEqual(
          expect.objectContaining({
            id: routineId,
            habits: [expect.objectContaining({ id, checkedIn })],
          }),
        );
      }
      expect(await prisma.habitCheckIn.count({ where: { habitId: id } })).toBe(
        Number(checkedIn),
      );
      expect(today.standaloneHabits).toEqual([]);
      const [year, month] = today.date.split('-');
      const { body } = await read(`/chronicle/${year}/${Number(month)}`);
      expect(body.habit.buildCompletionRate).toBe(Number(checkedIn));
      expect(body.routine.completionRate).toBe(Number(checkedIn));
      const status = checkedIn ? 'CARED' : 'PENDING';
      const latest = await eventually(
        tree,
        (item) => item?.weeks.at(-1)?.status === status,
      );
      expect(latest?.weeks.at(-1)?.status).toBe(status);
      expect((await read('/garden')).body.trees).toMatchObject([
        { subjectId: id },
      ]);
    };
    await assertProgress(false);
    const checkIn = `/habits/${id}/check-ins/today`;
    for (let round = 0; round < 2; round++) {
      await api.put(checkIn).set('Authorization', auth).expect(HttpStatus.OK);
      await api.put(checkIn).set('Authorization', auth).expect(HttpStatus.OK);
      await assertProgress(true);
      await api
        .delete(checkIn)
        .set('Authorization', auth)
        .expect(HttpStatus.NO_CONTENT);
      await assertProgress(false);
    }
    const transition = (action: string, expectedRevision: number) =>
      api
        .patch(`/habits/${id}/${action}`)
        .set('Authorization', auth)
        .send({ expectedRevision })
        .expect(HttpStatus.OK);
    await transition('archive', 1);
    expect((await read('/forge/today')).body.emptyReason).toBe(
      'NO_ACTIVE_HABITS',
    );
    await transition('restore', 2);
    await assertProgress(false);
    await transition('trash', 3);
    expect(await eventually(tree, (item) => !item)).toBeUndefined();
    expect((await read('/forge/today')).body.emptyReason).toBe(
      'NO_ACTIVE_HABITS',
    );
    await transition('untrash', 4);
    await assertProgress(false);
    await transition('trash', 5);
    await api
      .delete(`/habits/${id}`)
      .query({ expectedRevision: 6 })
      .set('Authorization', auth)
      .expect(HttpStatus.NO_CONTENT);
    expect(
      await eventually(
        () => subjectOf(id),
        (item) => item === null,
      ),
    ).toBeNull();
    expect(await tree()).toBeUndefined();
    expect((await read('/forge/today')).body.emptyReason).toBe(
      'NO_ACTIVE_HABITS',
    );
  });

  it('keeps past trees private until the source Habit is restored', async () => {
    const habitId = await createPlantedBuildHabit('Private reading');
    const subject = (await subjectOf(habitId))!;
    const at = '2018-01-01';
    await prisma.gardenSubject.update({
      where: { id: subject.id },
      data: { plantedOn: calendarDayToDate(at) },
    });
    const replay = async () => {
      const response = await request(app.getHttpServer())
        .get('/garden')
        .query({ at })
        .set('Authorization', `Bearer ${token}`)
        .expect(HttpStatus.OK);
      return response.body as GardenResponse;
    };
    const original = (await replay()).trees.find(
      (tree) => tree.subjectId === habitId,
    );
    expect(original?.name).toBe('Private reading');
    await patchHabit(habitId, 'trash', 1);
    await eventually(
      () => subjectOf(habitId),
      (row) => row?.hiddenAt != null,
    );
    const hidden = JSON.stringify(await replay());
    expect(hidden).not.toContain(habitId);
    expect(hidden).not.toContain(subject.id);
    expect(hidden).not.toContain('Private reading');
    await patchHabit(habitId, 'untrash', 2);
    await eventually(
      () => subjectOf(habitId),
      (row) => row?.hiddenAt === null,
    );
    expect((await replay()).trees).toContainEqual(original);
  });

  it('replays five years without leaking later renames or care into past weeks', async () => {
    const habitId = await createPlantedBuildHabit('Reading');
    const subject = (await subjectOf(habitId))!;
    const start = '2018-01-01'; // Monday
    const week = (index: number) => addDays(start, index * 7);
    const change = (index: number) => ({
      ownerId: subject.ownerId,
      subjectId: subject.id,
      occurredOn: calendarDayToDate(week(index)),
      sourceEventId: `${subject.id}-${index}`,
    });
    await prisma.gardenSubject.update({
      where: { id: subject.id },
      data: { plantedOn: calendarDayToDate(start), name: 'Read books' },
    });
    await prisma.gardenEntry.createMany({
      data: [
        {
          ...change(0),
          sourceEventId: `${subject.id}-schedule`,
          kind: 'RHYTHM_SET',
          detail: { type: 'DAILY', days: [] },
        },
        ...Array.from({ length: 104 }, (_, i) => ({
          ...change(i),
          kind: 'TENDED' as const,
        })),
        { ...change(104), kind: 'RESTED' },
        { ...change(130), kind: 'RENAMED', detail: { name: 'Read books' } },
        { ...change(156), kind: 'RESUMED' },
        ...Array.from({ length: 104 }, (_, i) => ({
          ...change(157 + i),
          kind: 'TENDED' as const,
        })),
      ],
    });
    const treeAt = async (index: number) => {
      const response = await request(app.getHttpServer())
        .get('/garden')
        .query({ at: week(index) })
        .set('Authorization', `Bearer ${token}`)
        .expect(HttpStatus.OK);
      return response.body.trees.find(
        (tree: { subjectId: string }) => tree.subjectId === habitId,
      );
    };
    const latest = await treeAt(260);
    expect(latest.name).toBe('Read books');
    expect(latest.weeks).toHaveLength(261);
    expect(latest.weeks[103].status).toBe('CARED');
    expect(latest.weeks[155].status).toBe('SKIPPED');
    expect(latest.weeks[156].status).toBe('RESTED');
    expect(latest.weeks[260].status).toBe('CARED');
    const past = await treeAt(129);
    expect(past.name).toBe('Reading');
    expect(past.weeks).toEqual(latest.weeks.slice(0, 130));
  });

  it('time-travels to a past day and rejects future or invalid dates', async () => {
    const current = await request(app.getHttpServer())
      .get('/garden')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);
    const today = current.body.today as string;
    const twoWeeksAgo = addDays(today, -14);
    const oneWeekAgo = addDays(today, -7);
    const tomorrow = addDays(today, 1);

    const pastHabitId = await createPlantedQuitHabit('Past quit', twoWeeksAgo);
    const todayHabitId = await createPlantedBuildHabit('Planted today');

    const pastGarden = await request(app.getHttpServer())
      .get('/garden')
      .query({ at: oneWeekAgo })
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.OK);

    expect(pastGarden.body.today).toBe(oneWeekAgo);
    const pastTrees = pastGarden.body.trees as {
      subjectId: string;
      weeks: { start: string }[];
    }[];
    const pastTree = pastTrees.find((t) => t.subjectId === pastHabitId);
    expect(pastTree).toBeDefined();
    expect(pastTree!.weeks).toHaveLength(2);
    expect(pastTrees.map((t) => t.subjectId)).not.toContain(todayHabitId);

    const futureRes = await request(app.getHttpServer())
      .get('/garden')
      .query({ at: tomorrow })
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.BAD_REQUEST);
    expect(futureRes.body.code).toBe('GARDEN_DATE_IN_FUTURE');

    await request(app.getHttpServer())
      .get('/garden')
      .query({ at: '2026-02-30' })
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatus.BAD_REQUEST);
  });

  // Dòng nhịp có riêng rhythmsOf; các test khác chỉ xét những gì đã xảy ra.
  const entriesOf = (habitId: string) =>
    prisma.gardenEntry.findMany({
      where: {
        subject: { subjectKind: 'HABIT', subjectId: habitId },
        kind: { not: 'RHYTHM_SET' },
      },
      orderBy: { sequence: 'asc' },
    });

  const rhythmsOf = (habitId: string) =>
    prisma.gardenEntry.findMany({
      where: {
        subject: { subjectKind: 'HABIT', subjectId: habitId },
        kind: 'RHYTHM_SET',
      },
      orderBy: { sequence: 'asc' },
    });

  async function createPlantedBuildHabit(title: string): Promise<string> {
    const created = await request(app.getHttpServer())
      .post('/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({ title, type: 'BUILD', frequencyType: 'DAILY', frequencyDays: [] })
      .expect(HttpStatus.CREATED);
    const habitId = created.body.id as string;
    await eventually(
      () => subjectOf(habitId),
      (row) => row !== null,
    );
    return habitId;
  }

  async function createPlantedQuitHabit(
    title: string,
    quitStartedAt: string,
  ): Promise<string> {
    const created = await request(app.getHttpServer())
      .post('/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({ title, type: 'QUIT', quitStartedAt })
      .expect(HttpStatus.CREATED);
    const habitId = created.body.id as string;
    await eventually(
      () => subjectOf(habitId),
      (row) => row !== null,
    );
    return habitId;
  }

  async function patchHabit(
    habitId: string,
    action: 'archive' | 'restore' | 'trash' | 'untrash',
    expectedRevision: number,
  ): Promise<void> {
    await request(app.getHttpServer())
      .patch(`/habits/${habitId}/${action}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ expectedRevision })
      .expect(HttpStatus.OK);
  }

  async function registerAndLogin(): Promise<string> {
    const suffix = `${Date.now()}${Math.random().toString(16).slice(2)}`;
    const email = `garden.${suffix}@example.com`;
    const password = 'garden-password-123';

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, username: `garden_${suffix}`, password })
      .expect(HttpStatus.CREATED);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(HttpStatus.OK);

    return login.body.accessToken as string;
  }
});
