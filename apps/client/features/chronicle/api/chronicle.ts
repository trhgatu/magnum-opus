import "server-only";

import type {
  ChronicleResponse,
  WeeklyChronicle,
  WeekSection,
} from "@repo/contracts";

import { apiFetch } from "@/lib/api";

export function getChronicle(
  year: number,
  month: number,
): Promise<ChronicleResponse> {
  return apiFetch<ChronicleResponse>(`/chronicle/${year}/${month}`);
}

export function getWeeklyChronicle(
  start: string,
  section?: WeekSection,
): Promise<WeeklyChronicle> {
  return apiFetch<WeeklyChronicle>(
    "/chronicle/weeks/" +
      start +
      (section ? "?section=" + encodeURIComponent(section) : ""),
  );
}
