import { MemoryOutbox } from './infrastructure/outbox/memory.outbox';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  CreateMemoryHandler,
  DeleteMemoryHandler,
  RestoreMemoryHandler,
  TrashMemoryHandler,
  UpdateMemoryHandler,
} from './application/commands/handlers';

import {
  GetMemoriesHandler,
  GetMemoryHandler,
} from './application/queries/handlers';

import { MEMORY_SOURCE_JOURNAL_READER } from './application/ports/memory-source-journal-reader.port';
import { MemoryMutationService } from './application/services';
import { MEMORY_REPOSITORY } from './domain/ports/memory.repository';
import { PrismaMemorySourceJournalReader } from './infrastructure/readers/prisma-memory-source-journal.reader';
import { PrismaMemoryRepository } from './infrastructure/repositories/prisma-memory.repository';
import { MemoryController } from './presentation/controllers/memory.controller';

const commandHandlers = [
  CreateMemoryHandler,
  DeleteMemoryHandler,
  RestoreMemoryHandler,
  TrashMemoryHandler,
  UpdateMemoryHandler,
];
const queryHandlers = [GetMemoriesHandler, GetMemoryHandler];

@Module({
  imports: [CqrsModule],
  controllers: [MemoryController],
  providers: [
    MemoryOutbox,
    {
      provide: MEMORY_REPOSITORY,
      useClass: PrismaMemoryRepository,
    },
    {
      provide: MEMORY_SOURCE_JOURNAL_READER,
      useClass: PrismaMemorySourceJournalReader,
    },
    MemoryMutationService,
    ...commandHandlers,
    ...queryHandlers,
  ],
})
export class MemoryModule {}
