import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { HabitCheckInOutbox } from './infrastructure/outbox/habit-check-in.outbox';
import {
  CheckInHabitHandler,
  UndoHabitCheckInHandler,
} from './application/commands/handlers';
import {
  CLOCK,
  HABIT_CHECK_IN_READER,
  USER_TIME_ZONE_READER,
  OWNED_HABIT_READER,
} from './application/ports';

import {
  GetHabitCheckInsHandler,
  GetHabitCheckInTodayHandler,
} from './application/queries/handlers';

import {
  PrismaHabitCheckInReader,
  PrismaOwnedHabitReader,
  PrismaUserTimeZoneReader,
} from './infrastructure/readers';

import { HabitCheckInContextService } from './application/services';
import { HABIT_CHECK_IN_REPOSITORY } from './domain/ports/habit-check-in.repository';
import { SystemClock } from './infrastructure/clock/system-clock';

import { PrismaHabitCheckInRepository } from './infrastructure/repositories/prisma-habit-check-in.repository';
import { HabitCheckInController } from './presentation/controllers/habit-check-in.controller';

@Module({
  imports: [CqrsModule],
  controllers: [HabitCheckInController],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: OWNED_HABIT_READER, useClass: PrismaOwnedHabitReader },
    { provide: USER_TIME_ZONE_READER, useClass: PrismaUserTimeZoneReader },
    { provide: HABIT_CHECK_IN_READER, useClass: PrismaHabitCheckInReader },
    {
      provide: HABIT_CHECK_IN_REPOSITORY,
      useClass: PrismaHabitCheckInRepository,
    },
    HabitCheckInContextService,
    CheckInHabitHandler,
    UndoHabitCheckInHandler,
    GetHabitCheckInTodayHandler,
    GetHabitCheckInsHandler,
    HabitCheckInOutbox,
  ],
})
export class HabitCheckInModule {}
