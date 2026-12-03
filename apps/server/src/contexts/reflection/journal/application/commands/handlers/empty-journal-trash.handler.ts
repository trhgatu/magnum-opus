import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { DomainException } from '@shared/domain/exceptions/domain.exception';
import { Result } from '@shared/domain/result';
import {
  JOURNAL_ENTRY_REPOSITORY,
  type JournalEntryRepository,
} from '../../../domain/ports/journal-entry.repository';
import { EmptyJournalTrashCommand } from '../empty-journal-trash.command';

@CommandHandler(EmptyJournalTrashCommand)
export class EmptyJournalTrashHandler implements ICommandHandler<
  EmptyJournalTrashCommand,
  Result<number, DomainException>
> {
  constructor(
    @Inject(JOURNAL_ENTRY_REPOSITORY)
    private readonly journalEntryRepository: JournalEntryRepository,
  ) {}

  public async execute(
    command: EmptyJournalTrashCommand,
  ): Promise<Result<number, DomainException>> {
    const deletedCount =
      await this.journalEntryRepository.deleteAllTrashedForOwner(
        command.ownerId,
      );

    return Result.ok(deletedCount);
  }
}
