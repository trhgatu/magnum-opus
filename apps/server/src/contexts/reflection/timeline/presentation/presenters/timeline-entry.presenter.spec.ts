import { TimelineEntryPresenter } from './timeline-entry.presenter';

describe('TimelineEntryPresenter', () => {
  const entry = {
    id: 'event',
    entryType: 'MEMORY_CREATED' as const,
    occurredOn: new Date('2026-12-31T00:00:00Z'),
    sourceId: 'private',
    title: 'Private title',
    sourceExists: true,
  };

  it('keeps only the marker when the source is unavailable', () => {
    expect(
      TimelineEntryPresenter.toResponse({ ...entry, sourceExists: false }),
    ).toEqual({
      id: entry.id,
      entryType: entry.entryType,
      occurredOn: entry.occurredOn.toISOString(),
      sourceExists: false,
      sourceId: null,
      title: null,
    });
  });

  it('preserves the link to an untitled journal', () => {
    expect(
      TimelineEntryPresenter.toResponse({
        ...entry,
        entryType: 'JOURNAL_SEALED',
        title: null,
      }),
    ).toMatchObject({
      sourceExists: true,
      sourceId: entry.sourceId,
      title: null,
    });
  });
});
