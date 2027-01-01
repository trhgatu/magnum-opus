import { Injectable } from '@nestjs/common';

import { PrismaService } from '@infrastructure/database/prisma.service';

import {
  FindTimelineOptions,
  FindTimelineResult,
  TimelineReader,
  TimelineEntryRecord,
} from '../../application/ports/timeline-reader.port';

type TimelineRow = Omit<TimelineEntryRecord, 'memoryDate'> & {
  calendarDate: Date | null;
  precision: NonNullable<TimelineEntryRecord['memoryDate']>['precision'] | null;
};

@Injectable()
export class PrismaTimelineReader implements TimelineReader {
  constructor(private readonly prisma: PrismaService) {}

  async findAllForOwner(
    ownerId: string,
    options: FindTimelineOptions,
  ): Promise<FindTimelineResult> {
    // Resolve the current date before pagination. A missing source keeps its
    // original marker, while a readable undated Memory sorts last.
    const [rows, total] = await this.prisma.$transaction(
      [
        this.prisma.$queryRaw<TimelineRow[]>`
        SELECT t.id, t.entry_type AS "entryType", t.source_id AS "sourceId",
               t.occurred_on AS "occurredOn", COALESCE(m.title, j.title) AS title,
               (m.id IS NOT NULL OR j.id IS NOT NULL) AS "sourceExists",
               m.occurred_on AS "calendarDate", m.occurred_on_precision AS precision
        FROM reflection_timeline_entries t
        LEFT JOIN memories m ON t.entry_type = 'MEMORY_CREATED'
          AND m.id = t.source_id AND m.owner_id = t.owner_id AND m.state = 'ACTIVE'
        LEFT JOIN journal_entries j ON t.entry_type = 'JOURNAL_SEALED'
          AND j.id = t.source_id AND j.owner_id = t.owner_id AND j.state <> 'TRASHED'
        WHERE t.owner_id = ${ownerId}
        ORDER BY CASE WHEN m.id IS NULL THEN t.occurred_on
                      WHEN m.occurred_on_precision = 'UNKNOWN' THEN NULL
                      ELSE m.occurred_on END DESC NULLS LAST, t.id ASC
        LIMIT ${options.take} OFFSET ${options.skip}
      `,
        this.prisma.reflectionTimelineEntry.count({ where: { ownerId } }),
      ],
      { isolationLevel: 'RepeatableRead' },
    );

    const entries = rows.map(({ calendarDate, precision, ...entry }) => ({
      ...entry,
      memoryDate: precision ? { value: calendarDate, precision } : null,
    }));
    return { entries, total };
  }
}
