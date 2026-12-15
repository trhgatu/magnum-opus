"use server";
import { getCurrentUser } from "@/features/account/api/current-user";
import {
  getJournalEntries,
  getJournalEntry,
} from "@/features/journal/api/journal";
import { getMemories, getMemory } from "@/features/memory/api/memory";
import { ApiError } from "@/lib/api";
import { validId } from "@/lib/validation";
import { sources, size, type Source, type Batch } from "./model";

export async function searchAccount() {
  return (await getCurrentUser()).id;
}
async function read(
  source: Source,
  search: string,
  page: number,
  timeZone: string,
): Promise<Batch> {
  const input = { search, page, limit: size, sortBy: "createdAt" as const };
  const result =
    source === "journal"
      ? await getJournalEntries(input)
      : await getMemories({ ...input, state: "ACTIVE", sortOrder: "desc" });
  const date = new Intl.DateTimeFormat("vi-VN", { timeZone });
  const items = result.data
    .filter((row) => row.state !== "TRASHED")
    .map((row) => {
      const text = row.content.trim();
      const match = text
        .toLocaleLowerCase("vi")
        .indexOf(search.toLocaleLowerCase("vi"));
      const start = Math.max(match - 48, 0);
      return {
        source,
        id: row.id,
        createdAt: row.createdAt,
        date: date.format(new Date(row.createdAt)),
        title:
          row.title?.trim() ||
          text.split("\n", 1)[0]?.slice(0, 120) ||
          "Không tiêu đề",
        excerpt:
          (start ? "…" : "") +
          text.slice(start, start + 160) +
          (text.length > start + 160 ? "…" : ""),
      };
    });
  return {
    source,
    items,
    page,
    more: page < result.meta.totalPages,
    total: result.meta.totalItems,
  };
}
export async function searchLibrary(
  ownerId: string,
  query: string,
  requests: Partial<Record<Source, number>>,
) {
  const user = await getCurrentUser();
  if (ownerId !== user.id) return null;
  if (typeof query !== "string" || !query.trim()) return [];
  return Promise.all(
    sources.flatMap((source) => {
      const page = requests?.[source];
      if (!page || !Number.isSafeInteger(page) || page < 1) return [];
      return [
        read(source, query.trim(), page, user.timeZone).catch(() => ({
          source,
          failed: true as const,
        })),
      ];
    }),
  );
}
export async function checkResult(ownerId: string, source: Source, id: string) {
  if (!validId(id) || !sources.includes(source)) return "gone";
  if ((await getCurrentUser()).id !== ownerId) return "account";
  try {
    const row =
      source === "journal" ? await getJournalEntry(id) : await getMemory(id);
    return row.state === "TRASHED" ? "gone" : "ok";
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 403)
    )
      return "gone";
    return "error";
  }
}
