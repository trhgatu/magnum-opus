import type { CalendarDay } from '@shared/domain/calendar-day';

import type { GardenRename } from './garden-entry';
import type { GardenLedgerRow } from './garden-week';

function latestHistoryRow(
  rows: readonly GardenLedgerRow[],
  at: CalendarDay,
  match: (row: GardenLedgerRow) => boolean,
): GardenLedgerRow | undefined {
  let latest: GardenLedgerRow | undefined;
  for (const row of rows) {
    if (
      match(row) &&
      row.occurredOn <= at &&
      (!latest || row.occurredOn >= latest.occurredOn)
    ) {
      latest = row;
    }
  }
  return latest;
}

/**
 * Chủ thể có hiện diện tại ngày `at` không. Nếu có lịch sử `HIDDEN`/`SHOWN`,
 * dòng hiệu lực mới nhất tới `at` quyết định; nếu chỉ có `HIDDEN` sau `at`
 * (bị xóa vào Thùng rác ở tương lai so với `at`) thì tại `at` vẫn hiện.
 * Dữ liệu cũ chưa có dòng lịch sử thì rơi về `currentHidden`.
 */
export function isSubjectVisibleAt(input: {
  entries: readonly GardenLedgerRow[];
  at: CalendarDay;
  currentHidden: boolean;
}): boolean {
  const { entries, at, currentHidden } = input;
  const isVisibility = (row: GardenLedgerRow) =>
    row.kind === 'HIDDEN' || row.kind === 'SHOWN';
  const hasHistory = entries.some(isVisibility);
  if (!hasHistory) return !currentHidden;

  const latest = latestHistoryRow(entries, at, isVisibility);
  return latest ? latest.kind !== 'HIDDEN' : true;
}

/**
 * Tên của chủ thể tại ngày `at`. Nếu có lịch sử `RENAMED` tới `at` thì lấy
 * tên mới nhất; nếu chỉ đổi tên sau `at` thì trả về `nameAtPlanting`; dữ
 * liệu cũ chưa có dòng `RENAMED` nào thì giữ `currentName`.
 */
export function subjectNameAt(input: {
  entries: readonly GardenLedgerRow[];
  at: CalendarDay;
  nameAtPlanting: string;
  currentName: string;
}): string {
  const { entries, at, nameAtPlanting, currentName } = input;
  const isRename = (row: GardenLedgerRow) => row.kind === 'RENAMED';
  const hasHistory = entries.some(isRename);
  if (!hasHistory) return currentName;

  const latest = latestHistoryRow(entries, at, isRename);
  if (!latest) return nameAtPlanting;
  const detail = latest.detail as GardenRename | null;
  return detail?.name ?? currentName;
}
