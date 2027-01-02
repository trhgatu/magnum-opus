import { Injectable } from '@nestjs/common';

import { MemoryState } from '@repo/database';

import { PrismaService } from '@infrastructure/database/prisma.service';

import { ChronicleSectionReader } from '../../application/ports/chronicle-section-reader.port';
import { MemorySectionData } from '../../application/section-data';
import { ChroniclePeriod } from '../../domain/value-objects';

import {
  calendarDayAt,
  calendarDayOf,
  calendarDayToDate,
} from '../../domain/calendar-day';
import type { WeekPeriod } from '../../domain/week-period';

@Injectable()
export class PrismaMemoryChronicleReader implements ChronicleSectionReader<'memory'> {
  public readonly module = 'memory' as const;
  public readonly schemaVersion = 1;
  public readonly historyOnly = false;

  constructor(private readonly prisma: PrismaService) {}

  public async getSummary(
    ownerId: string,
    period: ChroniclePeriod,
  ): Promise<MemorySectionData> {
    const memoryCount = await this.prisma.memory.count({
      where: {
        ownerId,
        state: MemoryState.ACTIVE,
        createdAt: { gte: period.start, lt: period.end },
      },
    });

    return { memoryCount };
  }

  public async getWeek(ownerId: string, w: WeekPeriod) {
    const rows = await this.prisma.memory.findMany({
      where: {
        ownerId,
        state: MemoryState.ACTIVE,
        OR: [
          { createdAt: { gte: w.start, lt: w.end } },
          {
            occurredOnPrecision: 'DAY',
            occurredOn: {
              gte: calendarDayToDate(w.from),
              lt: calendarDayToDate(w.to),
            },
          },
        ],
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        occurredOn: true,
        occurredOnPrecision: true,
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(
      ({ id, title, createdAt, occurredOn, occurredOnPrecision }) => ({
        id,
        title,
        savedDay: calendarDayAt(createdAt, w.timeZone),
        createdAt,
        occurredOn: occurredOn ? calendarDayOf(occurredOn) : null,
        precision: occurredOnPrecision,
      }),
    );
  }
}
