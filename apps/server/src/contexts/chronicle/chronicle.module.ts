import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  CHRONICLE_SECTION_READERS,
  CHRONICLE_SNAPSHOT_REPOSITORY,
  CLOCK,
  WEEK_READER,
  USER_TIME_ZONE_READER,
  type ChronicleSectionReader,
  type WeekReader,
} from './application/ports';
import { GetMonthlyChronicleHandler } from './application/queries/handlers/get-monthly-chronicle.handler';
import { ChronicleSectionReaderRegistry } from './application/services/chronicle-section-reader-registry';
import { SystemClock } from './infrastructure/clock/system-clock';
import {
  PrismaHabitChronicleReader,
  PrismaHabitHistoryReader,
  PrismaJournalChronicleReader,
  PrismaMemoryChronicleReader,
  PrismaMoodChronicleReader,
  PrismaProjectChronicleReader,
  PrismaRoutineChronicleReader,
  PrismaUserTimeZoneReader,
} from './infrastructure/readers';
import { PrismaChronicleSnapshotRepository } from './infrastructure/repositories/prisma-chronicle-snapshot.repository';
import { ChronicleController } from './presentation/controllers/chronicle.controller';
import { ForgetDeletedHabitService } from './application/services/forget-deleted-habit.service';
import { ForgetDeletedHabitHandler } from './infrastructure/outbox/forget-deleted-habit.handler';

import { GetWeeklyChronicleHandler } from './application/queries/handlers/get-weekly-chronicle.handler';

const SECTION_READERS = [
  PrismaHabitChronicleReader,
  PrismaRoutineChronicleReader,
  PrismaJournalChronicleReader,
  PrismaMemoryChronicleReader,
  PrismaMoodChronicleReader,
  PrismaProjectChronicleReader,
];

@Module({
  imports: [CqrsModule],
  controllers: [ChronicleController],
  providers: [
    GetWeeklyChronicleHandler,
    {
      provide: WEEK_READER,
      inject: [
        PrismaJournalChronicleReader,
        PrismaMemoryChronicleReader,
        PrismaHabitChronicleReader,
        PrismaRoutineChronicleReader,
        PrismaProjectChronicleReader,
      ],
      useFactory: (
        journal: PrismaJournalChronicleReader,
        memory: PrismaMemoryChronicleReader,
        habit: PrismaHabitChronicleReader,
        routine: PrismaRoutineChronicleReader,
        project: PrismaProjectChronicleReader,
      ): WeekReader => ({
        journal: journal.getWeek.bind(journal),
        memory: memory.getWeek.bind(memory),
        habit: habit.getWeek.bind(habit),
        routine: routine.getWeek.bind(routine),
        project: project.getWeek.bind(project),
      }),
    },
    { provide: CLOCK, useClass: SystemClock },
    ForgetDeletedHabitService,
    { provide: USER_TIME_ZONE_READER, useClass: PrismaUserTimeZoneReader },
    {
      provide: CHRONICLE_SNAPSHOT_REPOSITORY,
      useClass: PrismaChronicleSnapshotRepository,
    },
    PrismaHabitHistoryReader,
    ...SECTION_READERS,
    {
      provide: CHRONICLE_SECTION_READERS,
      useFactory: (...readers: ChronicleSectionReader[]) => readers,
      inject: SECTION_READERS,
    },
    {
      provide: ChronicleSectionReaderRegistry,
      useFactory: (readers: ChronicleSectionReader[]) =>
        ChronicleSectionReaderRegistry.from(readers),
      inject: [CHRONICLE_SECTION_READERS],
    },
    ForgetDeletedHabitHandler,
    GetMonthlyChronicleHandler,
  ],
})
export class ChronicleModule {}
