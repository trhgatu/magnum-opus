import { EmptyJournalTrashCommand } from '../empty-journal-trash.command';
import { EmptyJournalTrashHandler } from './empty-journal-trash.handler';

describe('EmptyJournalTrashHandler', () => {
  const repository = {
    deleteAllTrashedForOwner: jest.fn(),
  };
  const handler = new EmptyJournalTrashHandler(repository as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('permanently deletes all trashed entries for the owner and returns the count', async () => {
    repository.deleteAllTrashedForOwner.mockResolvedValue(3);

    const result = await handler.execute(
      new EmptyJournalTrashCommand('owner-1'),
    );

    expect(result.isSuccess).toBe(true);
    expect(result.unwrap()).toBe(3);
    expect(repository.deleteAllTrashedForOwner).toHaveBeenCalledWith('owner-1');
  });
});
