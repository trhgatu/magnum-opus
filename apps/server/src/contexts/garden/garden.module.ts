import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  PlantCreatedHabitHandler,
  UprootDeletedHabitHandler,
  RecordHabitCheckInHandler,
  RecordHabitCheckInUndoneHandler,
  RecordHabitRelapseHandler,
  ReplantQuitHabitHandler,
  HideTrashedHabitHandler,
  ShowRestoredHabitHandler,
  RecordHabitLifecycleHandler,
  RecordHabitRhythmHandler,
  AssignHabitBedHandler,
  RenameHabitTreeHandler,
  RecordJournalSealedHandler,
  HangCreatedMemoryHandler,
  MoveRedatedMemoryHandler,
  RemoveDeletedMemoryHandler,
  HideTrashedMemoryHandler,
  ShowRestoredMemoryHandler,
  RecordOnThisDayOpenedHandler,
} from './infrastructure/outbox';

import { PrismaGardenLedgerWriter } from './infrastructure/writers/prisma-garden-ledger.writer';
import {
  CLOCK,
  GARDEN_LEDGER_READER,
  USER_TIME_ZONE_READER,
  GARDEN_LEDGER_WRITER,
} from './application/ports';
import { GetGardenHandler } from './application/queries/handlers/get-garden.handler';
import { SystemClock } from './infrastructure/clock/system-clock';
import {
  PrismaUserTimeZoneReader,
  PrismaGardenLedgerReader,
} from './infrastructure/readers';
import { GardenController } from './presentation/controllers/garden.controller';
@Module({
  imports: [CqrsModule],
  controllers: [GardenController],
  providers: [
    GetGardenHandler,
    { provide: GARDEN_LEDGER_READER, useClass: PrismaGardenLedgerReader },
    { provide: USER_TIME_ZONE_READER, useClass: PrismaUserTimeZoneReader },
    { provide: CLOCK, useClass: SystemClock },
    PlantCreatedHabitHandler,
    UprootDeletedHabitHandler,
    RecordHabitCheckInHandler,
    RecordHabitCheckInUndoneHandler,
    RecordHabitRelapseHandler,
    ReplantQuitHabitHandler,
    HideTrashedHabitHandler,
    ShowRestoredHabitHandler,
    RecordHabitRhythmHandler,
    RecordHabitLifecycleHandler,
    RenameHabitTreeHandler,
    AssignHabitBedHandler,
    RecordJournalSealedHandler,
    HangCreatedMemoryHandler,
    HideTrashedMemoryHandler,
    MoveRedatedMemoryHandler,
    RemoveDeletedMemoryHandler,
    ShowRestoredMemoryHandler,
    RecordOnThisDayOpenedHandler,
    { provide: GARDEN_LEDGER_WRITER, useClass: PrismaGardenLedgerWriter },
  ],
})
export class GardenModule {}
