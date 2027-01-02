import { Injectable } from '@nestjs/common';

import { JournalEntryState } from '@repo/database';

import { PrismaService } from '@infrastructure/database/prisma.service';

import { ChronicleSectionReader } from '../../application/ports/chronicle-section-reader.port';
import { JournalSectionData } from '../../application/section-data';
import { ChroniclePeriod } from '../../domain/value-objects';

import { ChronicleMoodLabel } from '../../domain/enums';
import { calendarDayAt } from '../../domain/calendar-day';
import type { WeekPeriod } from '../../domain/week-period';

@Injectable()
export class PrismaJournalChronicleReader implements ChronicleSectionReader<'journal'> {
  public readonly module = 'journal' as const;
  public readonly schemaVersion = 1;
  public readonly historyOnly = false;

  constructor(private readonly prisma: PrismaService) {}

  public async getSummary(
    ownerId: string,
    period: ChroniclePeriod,
  ): Promise<JournalSectionData> {
    const entryCount = await this.prisma.journalEntry.count({
      where: {
        ownerId,
        state: JournalEntryState.SEALED,
        createdAt: { gte: period.start, lt: period.end },
      },
    });

    return { entryCount };
  }

  public async getWeek(ownerId: string, w: WeekPeriod) {
    const rows = await this.prisma.journalEntry.findMany({
      where: {
        ownerId,
        state: JournalEntryState.SEALED,
        createdAt: { gte: w.start, lt: w.end },
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        mood: { select: { label: true } },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(({ id, title, createdAt, mood }) => ({
      id,
      title,
      day: calendarDayAt(createdAt, w.timeZone),
      createdAt,
      mood: mood ? ChronicleMoodLabel[mood.label] : null,
    }));
  }
}
