import type { WeekPeriod } from '../../domain/week-period';
import type {
  WeekJournal,
  WeekMemory,
  WeekProject,
  WeekRoutine,
  WeekHabit,
} from '../section-data/weekly-section-data.type';
export const WEEK_READER = Symbol('WEEK_READER');
export interface WeekReader {
  journal(owner: string, week: WeekPeriod): Promise<WeekJournal[]>;
  memory(owner: string, week: WeekPeriod): Promise<WeekMemory[]>;
  project(owner: string, week: WeekPeriod): Promise<WeekProject[]>;
  habit(owner: string, week: WeekPeriod): Promise<WeekHabit[]>;
  routine(
    owner: string,
    week: WeekPeriod,
    habits: WeekHabit[],
  ): Promise<WeekRoutine[]>;
}
