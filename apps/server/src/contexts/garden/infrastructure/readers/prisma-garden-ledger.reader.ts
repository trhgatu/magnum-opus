import { Injectable } from '@nestjs/common';

import { PrismaService } from '@infrastructure/database/prisma.service';
import { CalendarDay, calendarDayOf } from '@shared/domain/calendar-day';
import { calendarDayToDate } from '@shared/domain/calendar-day';

import type {
  GardenLedgerReader,
  GardenSubjectLedger,
  GardenLanternRow,
} from '../../application/ports/garden-ledger-reader.port';
import type { GardenRename, GardenSchedule } from '../../domain/garden-entry';
import {
  isSubjectVisibleAt,
  subjectNameAt,
} from '../../domain/garden-subject-history';

@Injectable()
export class PrismaGardenLedgerReader implements GardenLedgerReader {
  constructor(private readonly prisma: PrismaService) {}

  async visibleSubjectsOf(
    ownerId: string,
    at: CalendarDay,
  ): Promise<GardenSubjectLedger[]> {
    const cutoff = calendarDayToDate(at);
    const subjects = await this.prisma.gardenSubject.findMany({
      where: { ownerId, plantedOn: { lte: cutoff } },
      orderBy: [{ plantedOn: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        subjectKind: true,
        subjectId: true,
        variant: true,
        name: true,
        nameAtPlanting: true,
        hiddenAt: true,
        simVersion: true,
        plantedOn: true,
        entries: {
          where: {
            OR: [
              { occurredOn: { lte: cutoff } },
              { kind: { in: ['HIDDEN', 'SHOWN', 'RENAMED'] } },
            ],
          },
          orderBy: { sequence: 'asc' },
          select: { kind: true, occurredOn: true, mark: true, detail: true },
        },
        bedId: true,
        bedName: true,
      },
    });

    if (!subjects.length) return [];

    // Historical visibility cannot grant access while the outbox catches up.
    const habits = await this.prisma.habit.findMany({
      where: {
        ownerId,
        id: { in: subjects.map((subject) => subject.subjectId) },
        state: { in: ['ACTIVE', 'ARCHIVED'] },
      },
      select: { id: true },
    });
    const readable = new Set(habits.map((habit) => habit.id));

    return subjects.flatMap(
      ({ plantedOn, entries, bedId, bedName, hiddenAt, name, ...subject }) => {
        if (!readable.has(subject.subjectId)) return [];
        const mappedEntries = entries.map((entry) => ({
          kind: entry.kind,
          occurredOn: calendarDayOf(entry.occurredOn),
          mark: entry.mark,
          detail: entry.detail as GardenSchedule | GardenRename | null,
        }));

        if (
          !isSubjectVisibleAt({
            entries: mappedEntries,
            at,
            currentHidden: hiddenAt !== null,
          })
        ) {
          return [];
        }

        return [
          {
            ...subject,
            name: subjectNameAt({
              entries: mappedEntries,
              at,
              nameAtPlanting: subject.nameAtPlanting,
              currentName: name,
            }),
            plantedOn: calendarDayOf(plantedOn),
            bed: bedId && bedName ? { id: bedId, name: bedName } : null,
            entries: mappedEntries.filter((entry) => entry.occurredOn <= at),
          },
        ];
      },
    );
  }

  async lastReflectedOn(
    ownerId: string,
    today: CalendarDay,
  ): Promise<CalendarDay | null> {
    const row = await this.prisma.gardenEntry.findFirst({
      where: {
        ownerId,
        kind: 'REFLECTED',
        occurredOn: {
          lte: calendarDayToDate(today),
        },
      },
      orderBy: { occurredOn: 'desc' },
      select: { occurredOn: true },
    });
    return row ? calendarDayOf(row.occurredOn) : null;
  }

  async visibleLanternsOf(
    ownerId: string,
    at: CalendarDay,
  ): Promise<GardenLanternRow[]> {
    const cutoff = calendarDayToDate(at);
    const lanterns = await this.prisma.gardenLantern.findMany({
      where: { ownerId, hiddenAt: null },
      orderBy: [
        { occurredOn: { sort: 'asc', nulls: 'first' } },
        { createdAt: 'asc' },
        { id: 'asc' },
      ],
      select: { id: true, memoryId: true, occurredOn: true, precision: true },
    });
    if (!lanterns.length) return [];

    // A delayed outbox event can leave a visible lantern after trash or deletion.
    const memories = await this.prisma.memory.findMany({
      where: {
        ownerId,
        state: 'ACTIVE',
        id: { in: lanterns.map((row) => row.memoryId) },
      },
      select: { id: true },
    });
    const readable = new Set(memories.map((memory) => memory.id));
    const rows = lanterns.filter((row) => readable.has(row.memoryId));
    const lit = rows.length
      ? await this.prisma.gardenEntry.groupBy({
          by: ['sourceRef'],
          where: {
            ownerId,
            kind: 'REFLECTED',
            occurredOn: { lte: cutoff },
            sourceRef: { in: rows.map((row) => row.memoryId) },
          },
          _max: { occurredOn: true },
        })
      : [];
    const litOn = new Map(
      lit.map((row) => [row.sourceRef, row._max.occurredOn]),
    );
    return rows.map((row) => {
      const last = litOn.get(row.memoryId);
      return {
        ...row,
        occurredOn: row.occurredOn ? calendarDayOf(row.occurredOn) : null,
        litOn: last ? calendarDayOf(last) : null,
      };
    });
  }
}
