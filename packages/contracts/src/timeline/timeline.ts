import type { MemoryDatePrecision } from '../memory/memory.js';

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
  /** Original event marker. Only Journal entries represent an instant. */
  occurredOn: string;
  /** Calendar date and precision from a readable Memory, never an instant. */
  memoryDate: { value: string | null; precision: MemoryDatePrecision } | null;
  title: string | null;
  sourceExists: boolean;
}
