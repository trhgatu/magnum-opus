export type GardenEntryKind =
  | 'TENDED'
  | 'UNTENDED'
  | 'MARKED'
  | 'RESTED'
  | 'RESUMED'
  | 'RHYTHM_SET'
  | 'REFLECTED'
  | 'HIDDEN'
  | 'SHOWN'
  | 'RENAMED';

export type GardenMark = 'SCAR';

export type GardenSchedule = {
  type: 'DAILY' | 'WEEKLY';
  days: number[];
};

export type GardenRename = {
  name: string;
};
