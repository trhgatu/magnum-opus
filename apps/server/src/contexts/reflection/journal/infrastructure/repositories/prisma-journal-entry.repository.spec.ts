import { outboxSerializerFor } from '@infrastructure/event-bus/outbox/testing/outbox-serializer.testing';
import { JournalOutbox } from '../outbox/journal.outbox';
import {
  JournalEntry as PrismaJournalEntry,
  JournalEntryState as PrismaJournalEntryState,
} from '@repo/database';

import { JournalEntryState } from '../../domain/enums';
import { JournalEntry } from '../../domain/journal-entry.aggregate';
import { JournalEntryId } from '../../domain/value-objects';
import { PrismaJournalEntryRepository } from './prisma-journal-entry.repository';

describe('PrismaJournalEntryRepository', () => {
  const journalEntry = {
    create: jest.fn(),
    updateMany: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    deleteMany: jest.fn(),
  };

  const outboxEvent = {
    createMany: jest.fn(),
  };

  const prisma = {
    journalEntry,
    outboxEvent,
    // `update()` dùng $transaction dạng callback (interactive transaction),
    // khác với findAllForOwner dùng dạng mảng — mock phải gọi lại callback
    // với chính `prisma`, giống cách prisma-notification.repository.spec.ts
    // đã làm cho pattern này.
    $transaction: jest.fn((arg: unknown) => {
      if (Array.isArray(arg)) return Promise.all(arg);
      return (arg as (tx: unknown) => Promise<unknown>)(prisma);
    }),
  };

  const repository = new PrismaJournalEntryRepository(
    prisma as never,
    outboxSerializerFor(JournalOutbox),
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('persists the complete aggregate state', async () => {
      journalEntry.create.mockResolvedValue(rawEntry());

      const entry = createDomainEntry();

      await repository.create(entry);

      expect(journalEntry.create).toHaveBeenCalledWith({
        data: entry.toPrimitives(),
      });
    });
  });

  describe('update', () => {
    it('updates only the owned entry at the expected revision', async () => {
      journalEntry.updateMany.mockResolvedValue({ count: 1 });

      const entry = createDomainEntry();
      entry.updateContent({
        title: 'Updated title',
        content: 'Updated content',
      });

      const updated = await repository.update(entry, 1);

      expect(updated).toBe(true);
      expect(journalEntry.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'entry-1',
          ownerId: 'owner-1',
          revision: 1,
        },
        data: {
          title: 'Updated title',
          content: 'Updated content',
          state: PrismaJournalEntryState.DRAFT,
          stateBeforeTrash: null,
          revision: 2,
          trashedAt: null,
          updatedAt: entry.updatedAt,
        },
      });
    });

    it('returns false when the expected revision is stale', async () => {
      journalEntry.updateMany.mockResolvedValue({ count: 0 });

      const entry = createDomainEntry();
      entry.updateContent({
        title: 'Updated title',
        content: 'Updated content',
      });

      const updated = await repository.update(entry, 1);

      expect(updated).toBe(false);
    });

    it('persists the outbox event in the same transaction when sealing succeeds', async () => {
      journalEntry.updateMany.mockResolvedValue({ count: 1 });

      const entry = createDomainEntry();
      entry.seal();
      const [sealedEvent] = entry.getDomainEvents();

      const updated = await repository.update(entry, 1);

      expect(updated).toBe(true);
      expect(outboxEvent.createMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({
            id: sealedEvent.eventId,
            type: 'reflection.journal-entry.sealed.v1',
            aggregateId: entry.id,
            payload: {
              journalEntryId: entry.id,
              ownerId: entry.ownerId,
              sealedAt: expect.any(String),
            },
          }),
        ],
      });
      // Aggregate không nên giữ lại event đã ghi thành công, tránh outbox
      // ghi trùng nếu cùng entry được update() một lần nữa.
      expect(entry.getDomainEvents()).toEqual([]);
    });

    it('does not persist the outbox event when the optimistic lock fails', async () => {
      journalEntry.updateMany.mockResolvedValue({ count: 0 });

      const entry = createDomainEntry();
      entry.seal();

      const updated = await repository.update(entry, 1);

      // Seal "thua" trong race (revision đã bị người khác đổi trước) không
      // được phép để lại dấu vết trên Timeline như thể nó đã thành công.
      expect(updated).toBe(false);
      expect(outboxEvent.createMany).not.toHaveBeenCalled();
    });

    it('does not touch the outbox table when the aggregate has no domain events', async () => {
      journalEntry.updateMany.mockResolvedValue({ count: 1 });

      const entry = createDomainEntry();
      entry.updateContent({
        title: 'Updated title',
        content: 'Updated content',
      });

      await repository.update(entry, 1);

      expect(outboxEvent.createMany).not.toHaveBeenCalled();
    });
  });

  describe('findByIdForOwner', () => {
    it('scopes the lookup by both entry ID and owner ID', async () => {
      journalEntry.findFirst.mockResolvedValue(rawEntry());

      const entry = await repository.findByIdForOwner('entry-1', 'owner-1');

      expect(journalEntry.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'entry-1',
          ownerId: 'owner-1',
        },
      });

      expect(entry?.id).toBe('entry-1');
      expect(entry?.ownerId).toBe('owner-1');
    });

    it('returns null when no owned entry exists', async () => {
      journalEntry.findFirst.mockResolvedValue(null);

      const entry = await repository.findByIdForOwner(
        'entry-1',
        'different-owner',
      );

      expect(entry).toBeNull();
    });
  });

  describe('findAllForOwner', () => {
    it('applies ownership, state, search, sorting and pagination', async () => {
      journalEntry.findMany.mockResolvedValue([rawEntry()]);
      journalEntry.count.mockResolvedValue(1);

      const result = await repository.findAllForOwner('owner-1', {
        skip: 10,
        take: 5,
        state: JournalEntryState.DRAFT,
        search: ' private ',
        sortBy: 'createdAt',
        sortOrder: 'asc',
      });

      const expectedWhere = {
        ownerId: 'owner-1',
        state: PrismaJournalEntryState.DRAFT,
        OR: [
          {
            title: {
              contains: 'private',
              mode: 'insensitive',
            },
          },
          {
            content: {
              contains: 'private',
              mode: 'insensitive',
            },
          },
        ],
      };

      expect(journalEntry.findMany).toHaveBeenCalledWith({
        where: expectedWhere,
        orderBy: {
          createdAt: 'asc',
        },
        skip: 10,
        take: 5,
      });

      expect(journalEntry.count).toHaveBeenCalledWith({
        where: expectedWhere,
      });

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(result.total).toBe(1);
      expect(result.entries).toHaveLength(1);
      expect(result.entries[0]?.id).toBe('entry-1');
    });

    it('uses default sorting and ignores blank search text', async () => {
      journalEntry.findMany.mockResolvedValue([]);
      journalEntry.count.mockResolvedValue(0);

      await repository.findAllForOwner('owner-1', {
        skip: 0,
        take: 10,
        search: '   ',
      });

      expect(journalEntry.findMany).toHaveBeenCalledWith({
        where: {
          ownerId: 'owner-1',
          state: {
            not: PrismaJournalEntryState.TRASHED,
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
        skip: 0,
        take: 10,
      });
    });
  });

  describe('deletePermanently', () => {
    it('deletes only an owned trashed entry at the expected revision', async () => {
      journalEntry.deleteMany.mockResolvedValue({ count: 1 });

      const deleted = await repository.deletePermanently(
        'entry-1',
        'owner-1',
        4,
      );

      expect(deleted).toBe(true);
      expect(journalEntry.deleteMany).toHaveBeenCalledWith({
        where: {
          id: 'entry-1',
          ownerId: 'owner-1',
          revision: 4,
          state: PrismaJournalEntryState.TRASHED,
        },
      });
    });

    it('returns false when nothing matches all delete conditions', async () => {
      journalEntry.deleteMany.mockResolvedValue({ count: 0 });

      const deleted = await repository.deletePermanently(
        'entry-1',
        'owner-1',
        3,
      );

      expect(deleted).toBe(false);
    });
  });

  describe('deleteAllTrashedForOwner', () => {
    it('permanently deletes only trashed entries belonging to the owner', async () => {
      journalEntry.deleteMany.mockResolvedValue({ count: 4 });

      const count = await repository.deleteAllTrashedForOwner('owner-1');

      expect(count).toBe(4);
      expect(journalEntry.deleteMany).toHaveBeenCalledWith({
        where: {
          ownerId: 'owner-1',
          state: PrismaJournalEntryState.TRASHED,
        },
      });
    });
  });
});

function createDomainEntry(): JournalEntry {
  return JournalEntry.rehydrate({
    id: new JournalEntryId('entry-1'),
    ownerId: 'owner-1',
    title: 'Private thought',
    content: 'Original content',
    state: JournalEntryState.DRAFT,
    stateBeforeTrash: null,
    revision: 1,
    trashedAt: null,
    createdAt: new Date('2026-08-01T00:00:00.000Z'),
    updatedAt: new Date('2026-08-01T00:00:00.000Z'),
  });
}

function rawEntry(): PrismaJournalEntry {
  return {
    id: 'entry-1',
    ownerId: 'owner-1',
    title: 'Private thought',
    content: 'Original content',
    state: PrismaJournalEntryState.DRAFT,
    stateBeforeTrash: null,
    revision: 1,
    trashedAt: null,
    createdAt: new Date('2026-08-01T00:00:00.000Z'),
    updatedAt: new Date('2026-08-01T00:00:00.000Z'),
  };
}
