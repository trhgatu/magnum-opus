import { ICommand } from '@nestjs/cqrs';

export class EmptyJournalTrashCommand implements ICommand {
  constructor(public readonly ownerId: string) {}
}
