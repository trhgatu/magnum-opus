import type { ChronicleMoodLabel } from '../../domain/enums';
import type { ChronicleModule } from './chronicle-section-data.type';
export type WeekSection = Exclude<ChronicleModule, 'mood'>;
export interface WeekSource {
  id: string;
  title: string;
}
export interface WeekJournal {
  id: string;
  title: string | null;
  day: string;
  createdAt: Date;
  mood: ChronicleMoodLabel | null;
}
export interface WeekMemory extends WeekSource {
  savedDay: string;
  createdAt: Date;
  occurredOn: string | null;
  precision: 'UNKNOWN' | 'YEAR' | 'MONTH' | 'DAY';
}
export interface WeekHabit extends WeekSource {
  due: string[];
  checked: string[];
  quit: null | { started: string; last: string | null; relapses: string[] };
}
export interface WeekRoutine extends WeekSource {
  sessions: { day: string; habitIds: string[] }[];
}
export interface WeekProject extends WeekSource {
  activeAtStart: boolean;
  changes: {
    day: string;
    at: Date;
    state: 'ACTIVE' | 'STOPPED' | 'PAUSED' | 'COMPLETED';
  }[];
}
// Null signals an unavailable section. An empty array is a successful read.
export interface WeeklyChronicleReadModel {
  start: string;
  endExclusive: string;
  today: string;
  timeZone: string;
  asOf: Date;
  journal: WeekJournal[] | null;
  memory: WeekMemory[] | null;
  habit: WeekHabit[] | null;
  routine: WeekRoutine[] | null;
  project: WeekProject[] | null;
}
