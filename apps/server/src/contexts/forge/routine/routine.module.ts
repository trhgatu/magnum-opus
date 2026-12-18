import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  AddRoutineHabitHandler,
  ArchiveRoutineHandler,
  CreateRoutineHandler,
  MoveRoutineHabitDownHandler,
  MoveRoutineHabitUpHandler,
  RemoveRoutineHabitHandler,
  ReorderRoutineHabitsHandler,
  RestoreRoutineHandler,
  UpdateRoutineTitleHandler,
} from './application/commands/handlers';
import {
  CLOCK,
  ROUTINE_HABIT_READER,
  ROUTINE_READER,
  USER_TIME_ZONE_READER,
} from './application/ports';
import {
  GetAvailableRoutineHabitsHandler,
  GetRoutineHandler,
  GetRoutinesHandler,
} from './application/queries/handlers';
import {
  RoutineMutationService,
  RoutineTodayService,
} from './application/services';
import { ROUTINE_REPOSITORY } from './domain/ports/routine.repository';
import { SystemClock } from './infrastructure/clock/system-clock';
import {
  PrismaRoutineHabitReader,
  PrismaRoutineReader,
  PrismaUserTimeZoneReader,
} from './infrastructure/readers';
import { PrismaRoutineRepository } from './infrastructure/repositories/prisma-routine.repository';
import { RoutineController } from './presentation/controllers/routine.controller';
import { RoutineOutbox } from './infrastructure/outbox/routine.outbox';

const commandHandlers = [
  AddRoutineHabitHandler,
  ArchiveRoutineHandler,
  CreateRoutineHandler,
  MoveRoutineHabitDownHandler,
  MoveRoutineHabitUpHandler,
  RemoveRoutineHabitHandler,
  ReorderRoutineHabitsHandler,
  RestoreRoutineHandler,
  UpdateRoutineTitleHandler,
];

const queryHandlers = [
  GetAvailableRoutineHabitsHandler,
  GetRoutineHandler,
  GetRoutinesHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [RoutineController],
  providers: [
    RoutineOutbox,
    { provide: CLOCK, useClass: SystemClock },
    { provide: USER_TIME_ZONE_READER, useClass: PrismaUserTimeZoneReader },
    {
      provide: ROUTINE_REPOSITORY,
      useClass: PrismaRoutineRepository,
    },
    {
      provide: ROUTINE_READER,
      useClass: PrismaRoutineReader,
    },
    {
      provide: ROUTINE_HABIT_READER,
      useClass: PrismaRoutineHabitReader,
    },
    RoutineMutationService,
    RoutineTodayService,
    ...commandHandlers,
    ...queryHandlers,
  ],
})
export class RoutineModule {}
