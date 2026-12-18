import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  ArchiveHabitHandler,
  CreateHabitHandler,
  RestoreHabitHandler,
  UpdateHabitHandler,
  DeleteHabitHandler,
  TrashHabitHandler,
  UntrashHabitHandler,
} from './application/commands/handlers';

import {
  CLOCK,
  HABIT_READER,
  USER_TIME_ZONE_READER,
  HABIT_OVERVIEW_READER,
} from './application/ports';

import {
  GetHabitsHandler,
  GetHabitOverviewItemHandler,
  GetHabitOverviewHandler,
  GetHabitHandler,
} from './application/queries/handlers';

import {
  HabitMutationService,
  HabitTodayService,
} from './application/services';
import { HABIT_REPOSITORY } from './domain/ports/habit.repository';
import { SystemClock } from './infrastructure/clock/system-clock';
import {
  PrismaHabitOverviewReader,
  PrismaHabitReader,
  PrismaUserTimeZoneReader,
} from './infrastructure/readers';
import { PrismaHabitRepository } from './infrastructure/repositories/prisma-habit.repository';
import { HabitController } from './presentation/controllers/habit.controller';
import { HabitOutbox } from './infrastructure/outbox/habit.outbox';

const commandHandlers = [
  ArchiveHabitHandler,
  CreateHabitHandler,
  DeleteHabitHandler,
  RestoreHabitHandler,
  TrashHabitHandler,
  UntrashHabitHandler,
  UpdateHabitHandler,
];
const queryHandlers = [
  GetHabitHandler,
  GetHabitsHandler,
  GetHabitOverviewHandler,
  GetHabitOverviewItemHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [HabitController],
  providers: [
    HabitOutbox,
    { provide: CLOCK, useClass: SystemClock },
    { provide: USER_TIME_ZONE_READER, useClass: PrismaUserTimeZoneReader },
    {
      provide: HABIT_REPOSITORY,
      useClass: PrismaHabitRepository,
    },
    {
      provide: HABIT_READER,
      useClass: PrismaHabitReader,
    },
    {
      provide: HABIT_OVERVIEW_READER,
      useClass: PrismaHabitOverviewReader,
    },
    HabitMutationService,
    HabitTodayService,
    ...commandHandlers,
    ...queryHandlers,
  ],
})
export class HabitModule {}
