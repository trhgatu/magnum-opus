import { Injectable } from '@nestjs/common';
import type { MoodLabel } from '@repo/contracts';

import { PrismaService } from '@infrastructure/database/prisma.service';

import type {
  JournalEntryExtras,
  JournalListReader,
} from '../../application/ports/journal-list-reader.port';

@Injectable()
export class PrismaJournalListReader implements JournalListReader {
  constructor(private readonly prisma: PrismaService) {}

  async extrasFor(
    ownerId: string,
    entryIds: readonly string[],
  ): Promise<Map<string, JournalEntryExtras>> {
    if (entryIds.length === 0) return new Map();
    const ids = [...entryIds];
    const [moods, memories] = await Promise.all([
      this.prisma.mood.findMany({
        where: { journalEntryId: { in: ids }, journalEntry: { ownerId } },
        select: { journalEntryId: true, label: true },
      }),
      this.prisma.memory.groupBy({
        by: ['sourceJournalEntryId'],
        where: { ownerId, state: 'ACTIVE', sourceJournalEntryId: { in: ids } },
        _count: { _all: true },
      }),
    ]);
    const moodOf = new Map(
      moods.map((mood) => [mood.journalEntryId, mood.label as MoodLabel]),
    );
    const countOf = new Map(
      memories.map((row) => [row.sourceJournalEntryId, row._count._all]),
    );
    return new Map(
      ids.map((id) => [
        id,
        { mood: moodOf.get(id) ?? null, memoryCount: countOf.get(id) ?? 0 },
      ]),
    );
  }

  async writtenDaysLast7(ownerId: string, now: Date): Promise<number> {
    // Mọi múi giờ nằm trong UTC-12..UTC+14, nên 7 ngày lịch địa phương kết
    // thúc ở `now` không bao giờ vượt quá 8 ngày UTC trước `now`.
    const earliest = new Date(now.getTime() - 8 * 86_400_000);
    const [row] = await this.prisma.$queryRaw<{ days: bigint }[]>`
      SELECT COUNT(DISTINCT (e.created_at AT TIME ZONE 'UTC' AT TIME ZONE tz.name)::date) AS days
      FROM journal_entries e
      JOIN users u ON u.id = e.owner_id
      CROSS JOIN LATERAL (
        SELECT COALESCE(
          (SELECT name FROM pg_timezone_names WHERE name = u.time_zone),
          'UTC'
        ) AS name
      ) tz
      WHERE e.owner_id = ${ownerId}
        AND e.state <> 'TRASHED'
        AND e.created_at >= ${earliest}
        AND (e.created_at AT TIME ZONE 'UTC' AT TIME ZONE tz.name)::date
          > (${now}::timestamptz AT TIME ZONE tz.name)::date - 7
    `;
    return Number(row?.days ?? 0);
  }
}
