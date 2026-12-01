import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { calendarDayAt, type CalendarDay } from '@shared/domain/calendar-day';

import { GardenDateInFutureException } from '../../../domain/exceptions';

import type {
  GardenSubjectKind,
  GardenVariant,
} from '../../../domain/garden-subject';

import {
  type GardenDatePrecision,
  lanternPlacedOn,
} from '../../../domain/garden-lantern';

import {
  type GardenWeek,
  gardenWeeks,
  weedsAfter,
} from '../../../domain/garden-week';
import { gardenLight } from '../../../domain/garden-light';
import { CLOCK, type Clock } from '../../ports/clock.port';
import {
  GARDEN_LEDGER_READER,
  type GardenLedgerReader,
} from '../../ports/garden-ledger-reader.port';
import {
  USER_TIME_ZONE_READER,
  type UserTimeZoneReader,
} from '../../ports/user-time-zone-reader.port';
import { GetGardenQuery } from '../get-garden.query';

export interface GardenTree {
  id: string;
  subjectKind: GardenSubjectKind;
  subjectId: string;
  variant: GardenVariant;
  name: string;
  nameAtPlanting: string;
  bed: { id: string; name: string } | null;
  simVersion: number;
  plantedOn: CalendarDay;
  weeks: GardenWeek[];
  weeds: number;
}

export interface GardenLantern {
  id: string;
  memoryId: string;
  occurredOn: CalendarDay | null;
  precision: GardenDatePrecision;
  /** Chỗ trên lối; null là chùm đèn chưa rõ ngày ở đầu lối. */
  placedOn: CalendarDay | null;
  litOn: CalendarDay | null;
}

export interface GardenResult {
  today: CalendarDay;
  trees: GardenTree[];
  light: number;
  lanterns: GardenLantern[];
}

/** Vườn của owner: mỗi cây là chuỗi tuần tính lại từ sổ (BA §7). */
@QueryHandler(GetGardenQuery)
export class GetGardenHandler implements IQueryHandler<
  GetGardenQuery,
  GardenResult
> {
  constructor(
    @Inject(GARDEN_LEDGER_READER)
    private readonly ledger: GardenLedgerReader,
    @Inject(USER_TIME_ZONE_READER)
    private readonly timeZoneReader: UserTimeZoneReader,
    @Inject(CLOCK)
    private readonly clock: Clock,
  ) {}

  public async execute(query: GetGardenQuery): Promise<GardenResult> {
    const now = this.clock.now();
    const timeZone = await this.timeZoneReader.getForUser(query.ownerId);
    const ownerToday = calendarDayAt(now, timeZone);

    if (query.at && query.at > ownerToday) {
      throw new GardenDateInFutureException(query.at, ownerToday);
    }

    const targetDay = query.at ?? ownerToday;
    const [subjects, lanterns, lastReflectedOn] = await Promise.all([
      this.ledger.visibleSubjectsOf(query.ownerId, targetDay),
      this.ledger.visibleLanternsOf(query.ownerId, targetDay),
      this.ledger.lastReflectedOn(query.ownerId, targetDay),
    ]);

    return {
      today: targetDay,
      light: gardenLight(lastReflectedOn, targetDay),
      lanterns: lanterns.map((lantern) => ({
        ...lantern,
        placedOn: lanternPlacedOn(lantern.occurredOn, lantern.precision),
      })),
      trees: subjects.map(({ entries, ...subject }) => {
        const weeks = gardenWeeks({
          variant: subject.variant,
          plantedOn: subject.plantedOn,
          today: targetDay,
          entries,
        });
        return { ...subject, weeks, weeds: weedsAfter(weeks) };
      }),
    };
  }
}
