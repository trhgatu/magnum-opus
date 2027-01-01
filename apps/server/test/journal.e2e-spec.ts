import { randomUUID } from 'node:crypto';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { DomainExceptionFilter } from '../src/presentation/filters/domain-exception.filter';
import { PrismaService } from '../src/infrastructure/database/prisma.service';

describe('Journal (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let ownerToken: string;
  let otherToken: string;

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
    ownerToken = await registerAndLogin('owner');
    otherToken = await registerAndLogin('other');
  });

  afterAll(async () => {
    await app?.close();
  });

  it('requires authentication for the Timeline read model', async () => {
    await request(app.getHttpServer())
      .get('/reflection/timeline')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('requires authentication', async () => {
    await request(app.getHttpServer())
      .get('/journal/entries')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('runs the private journal lifecycle with revision protection', async () => {
    const created = await request(app.getHttpServer())
      .post('/journal/entries')
      .set('Authorization', 'Bearer ' + ownerToken)
      .send({
        title: 'First thought',
        content: 'Original content',
      })
      .expect(HttpStatus.CREATED);

    const entryId = created.body.id as string;
    expect(created.body).toMatchObject({
      title: 'First thought',
      content: 'Original content',
      state: 'DRAFT',
      revision: 1,
    });
    expect(created.body).not.toHaveProperty('ownerId');

    await request(app.getHttpServer())
      .get('/journal/entries/' + entryId)
      .set('Authorization', 'Bearer ' + otherToken)
      .expect(HttpStatus.NOT_FOUND)
      .expect(({ body }) => expect(body.code).toBe('JOURNAL_ENTRY_NOT_FOUND'));

    const updated = await request(app.getHttpServer())
      .put('/journal/entries/' + entryId)
      .set('Authorization', 'Bearer ' + ownerToken)
      .send({
        title: 'Updated thought',
        content: 'Saved by the server',
        expectedRevision: 1,
      })
      .expect(HttpStatus.OK);
    expect(updated.body.revision).toBe(2);

    await request(app.getHttpServer())
      .put('/journal/entries/' + entryId)
      .set('Authorization', 'Bearer ' + ownerToken)
      .send({
        title: 'Stale overwrite',
        content: 'Must not win',
        expectedRevision: 1,
      })
      .expect(HttpStatus.CONFLICT)
      .expect(({ body }) =>
        expect(body.code).toBe('JOURNAL_ENTRY_REVISION_CONFLICT'),
      );

    const sealed = await lifecycle(entryId, 'seal', 2);
    expect(sealed.body).toMatchObject({
      state: 'SEALED',
      revision: 3,
    });

    // Seal đi qua Outbox (bất đồng bộ, OutboxPublisherService quét mỗi
    // 100ms mặc định) trước khi tới được bảng Timeline — đợi thay vì assert
    // ngay để không phụ thuộc vào tốc độ máy chạy CI.
    const timelineEntry = await waitFor(() =>
      prisma.reflectionTimelineEntry.findUnique({
        where: {
          entryType_sourceId: {
            entryType: 'JOURNAL_SEALED',
            sourceId: entryId,
          },
        },
      }),
    );
    expect(timelineEntry?.ownerId).toBe(await ownerIdFor(ownerToken));

    // Xác nhận qua đúng API thật (không chỉ query DB thẳng như ở trên) —
    // GET /reflection/timeline phải trả lại dòng vừa ghi, kèm tiêu đề tra
    // ngược từ Journal entry.
    const timelineResponse = await request(app.getHttpServer())
      .get('/reflection/timeline')
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.OK);
    const timelineItem = (
      timelineResponse.body.data as Array<{ sourceId: string }>
    ).find((item) => item.sourceId === entryId);
    expect(timelineItem).toMatchObject({
      entryType: 'JOURNAL_SEALED',
      sourceId: entryId,
      title: 'Updated thought',
      sourceExists: true,
    });

    // User khác không được thấy dòng Timeline của owner, dù biết entryId.
    const otherTimelineResponse = await request(app.getHttpServer())
      .get('/reflection/timeline')
      .set('Authorization', 'Bearer ' + otherToken)
      .expect(HttpStatus.OK);
    expect(
      (otherTimelineResponse.body.data as Array<{ sourceId: string }>).some(
        (item) => item.sourceId === entryId,
      ),
    ).toBe(false);

    await request(app.getHttpServer())
      .put('/journal/entries/' + entryId)
      .set('Authorization', 'Bearer ' + ownerToken)
      .send({
        title: 'Illegal edit',
        content: 'A sealed entry cannot be edited',
        expectedRevision: 3,
      })
      .expect(HttpStatus.CONFLICT)
      .expect(({ body }) =>
        expect(body.code).toBe('INVALID_JOURNAL_ENTRY_TRANSITION'),
      );

    const reopened = await lifecycle(entryId, 'reopen', 3);
    expect(reopened.body).toMatchObject({
      state: 'DRAFT',
      revision: 4,
    });

    const expectMarker = async (visible: boolean) => {
      const { body } = await request(app.getHttpServer())
        .get('/reflection/timeline?limit=1')
        .set('Authorization', 'Bearer ' + ownerToken)
        .expect(HttpStatus.OK);
      expect(body.meta).toMatchObject({ totalItems: 1, itemCount: 1 });
      expect(body.data[0]).toMatchObject({
        id: timelineEntry?.id,
        sourceExists: visible,
        sourceId: visible ? entryId : null,
        title: visible ? 'Updated thought' : null,
      });
    };

    const trashed = await lifecycle(entryId, 'trash', 4);
    await expectMarker(false);
    expect(trashed.body).toMatchObject({
      state: 'TRASHED',
      stateBeforeTrash: 'DRAFT',
      revision: 5,
    });

    const defaultList = await request(app.getHttpServer())
      .get('/journal/entries')
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.OK);
    expect(defaultList.body.data).toHaveLength(0);

    const trashList = await request(app.getHttpServer())
      .get('/journal/entries?state=TRASHED')
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.OK);
    expect(trashList.body.data).toHaveLength(1);

    await request(app.getHttpServer())
      .patch('/journal/entries/' + entryId + '/restore')
      .set('Authorization', 'Bearer ' + otherToken)
      .send({ expectedRevision: 5 })
      .expect(HttpStatus.NOT_FOUND);

    const restored = await lifecycle(entryId, 'restore', 5);
    await expectMarker(true);
    expect(restored.body).toMatchObject({
      state: 'DRAFT',
      stateBeforeTrash: null,
      revision: 6,
    });

    await request(app.getHttpServer())
      .delete('/journal/entries/' + entryId)
      .query({ expectedRevision: 6 })
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.CONFLICT)
      .expect(({ body }) =>
        expect(body.code).toBe('JOURNAL_ENTRY_PERMANENT_DELETE_FORBIDDEN'),
      );

    await lifecycle(entryId, 'trash', 6);

    await request(app.getHttpServer())
      .delete('/journal/entries/' + entryId)
      .query({ expectedRevision: 7 })
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.NO_CONTENT);
    await expectMarker(false);

    await request(app.getHttpServer())
      .get('/journal/entries/' + entryId)
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.NOT_FOUND);
  });

  // Danh sách mang theo tâm trạng và số ký ức của từng trang; tóm tắt đếm số
  // ngày đã viết trong 7 ngày qua. Chỉ dữ liệu của chính owner.
  it('lists each page with its mood and memories, and summarises the week', async () => {
    const token = await registerAndLogin('lister');
    const write = async (title: string) =>
      (
        await request(app.getHttpServer())
          .post('/journal/entries')
          .set('Authorization', 'Bearer ' + token)
          .send({ title, content: title })
          .expect(HttpStatus.CREATED)
      ).body.id as string;
    const felt = await write('Một ngày yên');
    const plain = await write('Một ngày thường');

    const strangerToken = await registerAndLogin('stranger');
    const strangerEntryId = (
      await request(app.getHttpServer())
        .post('/journal/entries')
        .set('Authorization', 'Bearer ' + strangerToken)
        .send({ title: 'Trang người khác', content: 'Riêng tư' })
        .expect(HttpStatus.CREATED)
    ).body.id as string;
    await request(app.getHttpServer())
      .post('/memories')
      .set('Authorization', 'Bearer ' + strangerToken)
      .send({
        title: 'Ký ức người khác',
        content: 'Riêng tư',
        sourceJournalEntryId: strangerEntryId,
      })
      .expect(HttpStatus.CREATED);

    await request(app.getHttpServer())
      .put(`/journal/entries/${felt}/mood`)
      .set('Authorization', 'Bearer ' + token)
      .send({ label: 'CALM' })
      .expect(HttpStatus.OK);
    for (const title of ['Ký ức một', 'Ký ức hai']) {
      await request(app.getHttpServer())
        .post('/memories')
        .set('Authorization', 'Bearer ' + token)
        .send({ title, content: title, sourceJournalEntryId: felt })
        .expect(HttpStatus.CREATED);
    }

    const list = await request(app.getHttpServer())
      .get('/journal/entries')
      .set('Authorization', 'Bearer ' + token)
      .expect(HttpStatus.OK);
    const byId = new Map(
      (
        list.body.data as {
          id: string;
          mood: string | null;
          memoryCount: number;
        }[]
      ).map((entry) => [entry.id, entry]),
    );
    expect(byId.get(felt)).toMatchObject({ mood: 'CALM', memoryCount: 2 });
    expect(byId.get(plain)).toMatchObject({ mood: null, memoryCount: 0 });
    expect(byId.has(strangerEntryId)).toBe(false);

    // Hai trang cùng hôm nay là một ngày đã viết.
    await request(app.getHttpServer())
      .get('/journal/summary')
      .set('Authorization', 'Bearer ' + token)
      .expect(HttpStatus.OK)
      .expect(({ body }) => expect(body).toEqual({ writtenDaysLast7: 1 }));
    await request(app.getHttpServer())
      .get('/journal/summary')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('deduplicates concurrent captures per owner without overwriting a draft', async () => {
    const captureId = randomUUID();
    const content = '  Ý nghĩ\nDòng hai  ';
    const capture = (token: string, key: string = captureId, text = content) =>
      request(app.getHttpServer())
        .post('/journal/entries')
        .set('Authorization', 'Bearer ' + token)
        .send({ captureId: key, content: text })
        .expect(HttpStatus.CREATED);
    await request(app.getHttpServer())
      .post('/journal/entries')
      .set('Authorization', 'Bearer ' + ownerToken)
      .send({ captureId, content: '  ' })
      .expect(HttpStatus.BAD_REQUEST);
    const [first, retry] = await Promise.all([
      capture(ownerToken),
      capture(ownerToken),
    ]);
    const id = first.body.id as string;
    expect(retry.body).toMatchObject({ id, content, state: 'DRAFT' });
    expect(
      (await capture(ownerToken, captureId, 'different')).body,
    ).toMatchObject({ id, content });
    expect((await capture(otherToken)).body.id).not.toEqual(id);
    expect((await capture(ownerToken, randomUUID())).body.id).not.toEqual(id);
    await request(app.getHttpServer())
      .get('/journal/entries/' + id)
      .set('Authorization', 'Bearer ' + ownerToken)
      .expect(HttpStatus.OK);
  });
  it('searches owned drafts, sealed entries and active memories before pagination', async () => {
    const term = 'Mưa đầu mùa';
    const write = async (token: string, path: string, title: string) =>
      (
        await request(app.getHttpServer())
          .post(path)
          .set('Authorization', 'Bearer ' + token)
          .send({ title, content: term })
          .expect(HttpStatus.CREATED)
      ).body.id as string;
    const journal = '/journal/entries';
    const draft = await write(ownerToken, journal, 'Draft');
    const sealed = await write(ownerToken, journal, 'Sealed');
    await lifecycle(sealed, 'seal', 1);
    await lifecycle(await write(ownerToken, journal, 'Discarded'), 'trash', 1);
    const memory = await write(ownerToken, '/memories', 'Memory');
    await write(otherToken, journal, 'Other draft');
    await write(otherToken, '/memories', 'Other memory');
    const search = (path: string, page: number) =>
      request(app.getHttpServer())
        .get(path)
        .set('Authorization', 'Bearer ' + ownerToken)
        .query({
          search: term.toUpperCase(),
          sortBy: 'createdAt',
          page,
          limit: 1,
        })
        .expect(HttpStatus.OK);
    const first = await search(journal, 1);
    const second = await search(journal, 2);
    expect(first.body.meta.totalItems).toBe(2);
    expect([first.body.data[0].id, second.body.data[0].id]).toEqual(
      expect.arrayContaining([draft, sealed]),
    );
    const found = await search('/memories', 1);
    expect(found.body.meta.totalItems).toBe(1);
    expect(found.body.data[0].id).toBe(memory);
  });
  async function ownerIdFor(token: string): Promise<string> {
    const response = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', 'Bearer ' + token)
      .expect(HttpStatus.OK);
    return response.body.id as string;
  }

  async function waitFor<T>(
    read: () => Promise<T | null>,
    timeoutMs = 2_000,
    intervalMs = 50,
  ): Promise<T | null> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const result = await read();
      if (result) return result;
      if (Date.now() >= deadline) return null;
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  async function lifecycle(
    entryId: string,
    action: 'seal' | 'reopen' | 'trash' | 'restore',
    expectedRevision: number,
  ) {
    return request(app.getHttpServer())
      .patch('/journal/entries/' + entryId + '/' + action)
      .set('Authorization', 'Bearer ' + ownerToken)
      .send({ expectedRevision })
      .expect(HttpStatus.OK);
  }

  async function registerAndLogin(label: string): Promise<string> {
    const suffix = Date.now().toString() + Math.random().toString(16).slice(2);
    const email = 'journal.' + label + '.' + suffix + '@example.com';
    const password = 'journal-password-123';

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email,
        username: 'journal_' + label + '_' + suffix,
        password,
      })
      .expect(HttpStatus.CREATED);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(HttpStatus.OK);

    return login.body.accessToken as string;
  }
});
