export const TIMELINE_ENTRY_TYPES = [
  'JOURNAL_SEALED',
  'MEMORY_CREATED',
] as const;
export type TimelineEntryType = (typeof TIMELINE_ENTRY_TYPES)[number];

export interface TimelineEntryResponse {
  id: string;
  entryType: TimelineEntryType;
  /** Unavailable sources keep their event marker but expose no source metadata. */
  sourceId: string | null;
  occurredOn: string;
  title: string | null;
  sourceExists: boolean;
}
