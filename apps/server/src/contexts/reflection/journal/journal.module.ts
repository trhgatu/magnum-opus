import { JournalOutbox } from './infrastructure/outbox/journal.outbox';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  CreateJournalEntryHandler,
  DeleteJournalEntryHandler,
  ReopenJournalEntryHandler,
  RestoreJournalEntryHandler,
  SealJournalEntryHandler,
  TrashJournalEntryHandler,
  UpdateJournalEntryHandler,
  EmptyJournalTrashHandler,
} from './application/commands/handlers';

import {
  GetJournalEntriesHandler,
  GetJournalEntryHandler,
  GetJournalSummaryHandler,
} from './application/queries/handlers';

import { JOURNAL_LIST_READER } from './application/ports/journal-list-reader.port';
import { PrismaJournalListReader } from './infrastructure/readers/prisma-journal-list.reader';
import { JournalSummaryController } from './presentation/controllers/journal-summary.controller';
import { JournalEntryMutationService } from './application/services';
import { JOURNAL_ENTRY_REPOSITORY } from './domain/ports/journal-entry.repository';
import { PrismaJournalEntryRepository } from './infrastructure/repositories/prisma-journal-entry.repository';
import { JournalController } from './presentation/controllers/journal.controller';

const commandHandlers = [
  CreateJournalEntryHandler,
  DeleteJournalEntryHandler,
  ReopenJournalEntryHandler,
  RestoreJournalEntryHandler,
  SealJournalEntryHandler,
  TrashJournalEntryHandler,
  UpdateJournalEntryHandler,
  EmptyJournalTrashHandler,
];

const queryHandlers = [
  GetJournalEntriesHandler,
  GetJournalEntryHandler,
  GetJournalSummaryHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [JournalController, JournalSummaryController],
  providers: [
    JournalOutbox,
    {
      provide: JOURNAL_ENTRY_REPOSITORY,
      useClass: PrismaJournalEntryRepository,
    },
    { provide: JOURNAL_LIST_READER, useClass: PrismaJournalListReader },
    JournalEntryMutationService,
    ...commandHandlers,
    ...queryHandlers,
  ],
})
export class JournalModule {}
