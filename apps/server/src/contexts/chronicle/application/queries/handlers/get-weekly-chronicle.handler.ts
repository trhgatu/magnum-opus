import { Inject, Logger } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { Result } from '@shared/domain/result';
import type { DomainException } from '@shared/domain/exceptions/domain.exception';
import { InvalidChronicleWeekException } from '../../../domain/exceptions/invalid-chronicle-week.exception';
import { weekPeriod } from '../../../domain/week-period';
import {
  CLOCK,
  type Clock,
  USER_TIME_ZONE_READER,
  type UserTimeZoneReader,
  WEEK_READER,
  type WeekReader,
} from '../../ports';
import type {
  WeekSection,
  WeeklyChronicleReadModel,
} from '../../section-data/weekly-section-data.type';
import { GetWeeklyChronicleQuery } from '../get-weekly-chronicle.query';

@QueryHandler(GetWeeklyChronicleQuery)
export class GetWeeklyChronicleHandler implements IQueryHandler<GetWeeklyChronicleQuery> {
  constructor(
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(USER_TIME_ZONE_READER) private readonly zones: UserTimeZoneReader,
    @Inject(WEEK_READER) private readonly reader: WeekReader,
  ) {}
  async execute({
    ownerId: owner,
    monday,
    section,
  }: GetWeeklyChronicleQuery): Promise<
    Result<WeeklyChronicleReadModel, DomainException>
  > {
    const week = weekPeriod(
      monday,
      await this.zones.getForUser(owner),
      this.clock.now(),
    );
    if (!week) return Result.fail(new InvalidChronicleWeekException());
    const { from: start, endExclusive, today, timeZone, asOf } = week;
    // Mood follows Journal. Retry Habit and Routine together to keep the same schedule.
    async function read<T>(name: WeekSection, load: () => Promise<T>) {
      if (
        section &&
        section !== name &&
        ![section, name].every((key) => key === 'habit' || key === 'routine')
      )
        return null;
      try {
        return await load();
      } catch {
        Logger.warn('Weekly section unavailable: ' + name, 'Chronicle');
        return null;
      }
    }
    const habits = read('habit', () => this.reader.habit(owner, week));
    const [journal, memory, project, habit, routine] = await Promise.all([
      read('journal', () => this.reader.journal(owner, week)),
      read('memory', () => this.reader.memory(owner, week)),
      read('project', () => this.reader.project(owner, week)),
      habits,
      habits.then(
        (items) =>
          items &&
          read('routine', () => this.reader.routine(owner, week, items)),
      ),
    ]);
    return Result.ok({
      start,
      endExclusive,
      today,
      timeZone,
      asOf,
      journal,
      memory,
      project,
      habit,
      routine,
    });
  }
}
