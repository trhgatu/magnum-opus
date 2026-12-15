import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import {
  JournalEntryState as PrismaJournalEntryState,
  Prisma,
} from '@repo/database';

import { PrismaService } from '@infrastructure/database/prisma.service';
import { OutboxSerializer } from '@infrastructure/event-bus/outbox/outbox-publication';
import { JournalEntry } from '../../domain/journal-entry.aggregate';
import {
  FindJournalEntriesOptions,
  JournalEntryRepository,
} from '../../domain/ports/journal-entry.repository';
import { PrismaJournalEntryMapper } from '../mappers/prisma-journal-entry.mapper';

@Injectable()
export class PrismaJournalEntryRepository implements JournalEntryRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly outbox: OutboxSerializer,
  ) {}

  // UUID v5: namespace is the owner's UUID. PostgreSQL's primary key
  // serializes concurrent retries, even across different API replicas.
  public async createOnce(
    entry: JournalEntry,
    captureId: string,
  ): Promise<JournalEntry> {
    const bytes = createHash('sha1')
      .update(Buffer.from(entry.ownerId.replaceAll('-', ''), 'hex'))
      .update('journal:' + captureId.toLowerCase())
      .digest();
    bytes[6] = (bytes[6] & 15) | 80;
    bytes[8] = (bytes[8] & 63) | 128;
    const id = [
      bytes.toString('hex', 0, 4),
      bytes.toString('hex', 4, 6),
      bytes.toString('hex', 6, 8),
      bytes.toString('hex', 8, 10),
      bytes.toString('hex', 10, 16),
    ].join('-');
    await this.prisma.journalEntry.createMany({
      data: [{ ...PrismaJournalEntryMapper.toPersistence(entry), id }],
      skipDuplicates: true,
    });
    const saved = await this.findByIdForOwner(id, entry.ownerId);
    if (!saved) throw new Error('Journal capture unavailable');
    return saved;
  }
  public async create(entry: JournalEntry): Promise<void> {
    const raw = PrismaJournalEntryMapper.toPersistence(entry);

    await this.prisma.journalEntry.create({
      data: raw,
    });
  }

  public async update(
    entry: JournalEntry,
    expectedRevision: number,
  ): Promise<boolean> {
    const raw = PrismaJournalEntryMapper.toPersistence(entry);
    const outboxEvents = entry
      .getDomainEvents()
      .map((event) => this.outbox.serialize(event));

    const updated = await this.prisma.$transaction(async (tx) => {
      const result = await tx.journalEntry.updateMany({
        where: {
          id: raw.id,
          ownerId: raw.ownerId,
          revision: expectedRevision,
        },
        data: {
          title: raw.title,
          content: raw.content,
          state: raw.state,
          stateBeforeTrash: raw.stateBeforeTrash,
          revision: raw.revision,
          trashedAt: raw.trashedAt,
          updatedAt: raw.updatedAt,
        },
      });

      if (result.count === 1 && outboxEvents.length > 0) {
        await tx.outboxEvent.createMany({
          data: outboxEvents,
        });
      }

      return result.count === 1;
    });

    entry.clearDomainEvents();

    return updated;
  }

  public async findByIdForOwner(
    id: string,
    ownerId: string,
  ): Promise<JournalEntry | null> {
    const raw = await this.prisma.journalEntry.findFirst({
      where: {
        id,
        ownerId,
      },
    });

    return raw ? PrismaJournalEntryMapper.toDomain(raw) : null;
  }

  public async findAllForOwner(
    ownerId: string,
    options: FindJournalEntriesOptions,
  ): Promise<{
    entries: JournalEntry[];
    total: number;
  }> {
    const search = options.search?.trim();

    const where: Prisma.JournalEntryWhereInput = {
      ownerId,
      state: options.state
        ? options.state
        : { not: PrismaJournalEntryState.TRASHED },
      ...(search
        ? {
            OR: [
              {
                title: {
                  contains: search,
                  mode: 'insensitive',
                },
              },
              {
                content: {
                  contains: search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const sortBy = options.sortBy ?? 'updatedAt';
    const sortOrder = options.sortOrder ?? 'desc';

    const orderBy: Prisma.JournalEntryOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    const [rawEntries, total] = await this.prisma.$transaction([
      this.prisma.journalEntry.findMany({
        where,
        orderBy: [orderBy, { id: 'asc' }],
        skip: options.skip,
        take: options.take,
      }),
      this.prisma.journalEntry.count({
        where,
      }),
    ]);

    return {
      entries: rawEntries.map((raw) => PrismaJournalEntryMapper.toDomain(raw)),
      total,
    };
  }

  public async deletePermanently(
    id: string,
    ownerId: string,
    expectedRevision: number,
  ): Promise<boolean> {
    const result = await this.prisma.journalEntry.deleteMany({
      where: {
        id,
        ownerId,
        revision: expectedRevision,
        state: PrismaJournalEntryState.TRASHED,
      },
    });

    return result.count === 1;
  }

  public async deleteAllTrashedForOwner(ownerId: string): Promise<number> {
    const result = await this.prisma.journalEntry.deleteMany({
      where: {
        ownerId,
        state: PrismaJournalEntryState.TRASHED,
      },
    });

    return result.count;
  }
}
