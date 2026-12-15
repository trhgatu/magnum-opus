import { it, expect } from "vitest";
import { mergeHits, keyOf, type Source } from "./model";
it("orders by creation, source and ID across pages without duplicates", () => {
  function batch(source: Source, page: number, ids: string[]) {
    return {
      source,
      page,
      total: 3,
      more: false,
      items: ids.map((id) => ({
        source,
        id,
        title: "",
        excerpt: "",
        date: "",
        createdAt: id === "c" ? "2026-02-01" : "2026-01-01",
      })),
    };
  }
  expect(
    mergeHits([
      batch("memory", 1, ["a", "c"]),
      batch("journal", 1, ["a"]),
      batch("journal", 2, ["b", "a"]),
    ]).map(keyOf),
  ).toEqual(["memory/c", "journal/a", "journal/b", "memory/a"]);
});
