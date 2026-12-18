import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { LogRelapseHandler } from './application/commands/handlers/log-relapse.handler';
import {
  CLOCK,
  HABIT_PROGRESS_READER,
  OWNED_HABIT_READER,
  USER_TIME_ZONE_READER,
} from './application/ports';
import { GetHabitProgressHandler } from './application/queries/handlers/get-habit-progress.handler';
import { HABIT_RELAPSE_REPOSITORY } from './domain/ports/habit-relapse.repository';
import { SystemClock } from './infrastructure/clock/system-clock';
import {
  PrismaHabitProgressReader,
  PrismaOwnedHabitReader,
  PrismaUserTimeZoneReader,
} from './infrastructure/readers';
import { PrismaHabitRelapseRepository } from './infrastructure/repositories/prisma-habit-relapse.repository';
import { HabitRelapseController } from './presentation/controllers/habit-relapse.controller';
import { HabitRelapseOutbox } from './infrastructure/outbox/habit-relapse.outbox';
@Module({
  imports: [CqrsModule],
  controllers: [HabitRelapseController],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: OWNED_HABIT_READER, useClass: PrismaOwnedHabitReader },
    { provide: USER_TIME_ZONE_READER, useClass: PrismaUserTimeZoneReader },
    { provide: HABIT_PROGRESS_READER, useClass: PrismaHabitProgressReader },
    {
      provide: HABIT_RELAPSE_REPOSITORY,
      useClass: PrismaHabitRelapseRepository,
    },
    LogRelapseHandler,
    GetHabitProgressHandler,
    HabitRelapseOutbox,
  ],
})
export class HabitRelapseModule {}
