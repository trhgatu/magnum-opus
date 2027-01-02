import type { WeeklyChronicleReadModel } from '../../application/section-data/weekly-section-data.type';
import type { WeeklyChronicle, ChronicleResponse } from '@repo/contracts';

import type { MonthlyChronicleReadModel } from '../../application/queries';

export class ChroniclePresenter {
  public static toWeeklyResponse(
    week: WeeklyChronicleReadModel,
  ): WeeklyChronicle {
    return {
      start: week.start,
      endExclusive: week.endExclusive,
      today: week.today,
      timeZone: week.timeZone,
      asOf: week.asOf.toISOString(),
      journal:
        week.journal?.map(({ id, title, day, mood, createdAt }) => ({
          id,
          title,
          day,
          mood,
          createdAt: createdAt.toISOString(),
        })) ?? null,
      memory:
        week.memory?.map(
          ({ id, title, savedDay, occurredOn, precision, createdAt }) => ({
            id,
            title,
            savedDay,
            occurredOn,
            precision,
            createdAt: createdAt.toISOString(),
          }),
        ) ?? null,
      habit: week.habit,
      routine: week.routine,
      project:
        week.project?.map(({ id, title, activeAtStart, changes }) => ({
          id,
          title,
          activeAtStart,
          changes: changes.map(({ day, at, state }) => ({
            day,
            state,
            at: at.toISOString(),
          })),
        })) ?? null,
    };
  }
  public static toResponse(
    chronicle: MonthlyChronicleReadModel,
  ): ChronicleResponse {
    const { habit, routine, project, journal, mood, memory } =
      chronicle.sections;

    return {
      year: chronicle.year,
      currentSealedJournalCount: chronicle.currentSealedJournalCount,
      month: chronicle.month,
      computedAt: chronicle.computedAt.toISOString(),
      habit,
      routine,
      project,
      journal,
      mood,
      memory,
    };
  }
}
