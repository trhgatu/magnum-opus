"use server";
import type { WeekSection } from "@repo/contracts";
import { getCurrentUser } from "@/features/account/api/current-user";
import { getWeeklyChronicle } from "../api/chronicle";
import { ApiError } from "@/lib/api";
import { validMonday } from "../lib/week";

export async function readWeek(
  start: string,
  owner: string,
  section?: WeekSection,
) {
  if (!validMonday(start)) return "invalid" as const;
  try {
    if ((await getCurrentUser()).id !== owner) return "session" as const;
    return await getWeeklyChronicle(start, section);
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 400) return "invalid" as const;
      if (e.status === 401 || e.status === 403) return "session" as const;
    }
    return "failed" as const;
  }
}
