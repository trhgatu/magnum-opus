import type { TimelineEntryResponse } from '@repo/contracts';

import type { TimelineEntryRecord } from '../../application/ports/timeline-reader.port';

export class TimelineEntryPresenter {
  static toResponse(entry: TimelineEntryRecord): TimelineEntryResponse {
    const date =
      entry.sourceExists && entry.entryType === 'MEMORY_CREATED'
        ? entry.memoryDate
        : null;
    return {
      id: entry.id,
      entryType: entry.entryType,
      sourceId: entry.sourceExists ? entry.sourceId : null,
      occurredOn: entry.occurredOn.toISOString(),
      memoryDate: date
        ? {
            value: date.value?.toISOString().slice(0, 10) ?? null,
            precision: date.precision,
          }
        : null,
      title: entry.sourceExists ? entry.title : null,
      sourceExists: entry.sourceExists,
    };
  }
}
