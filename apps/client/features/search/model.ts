export const sources = ["journal", "memory"] as const;
export type Source = (typeof sources)[number];
export const labels = { journal: "Nhật ký", memory: "Ký ức" };
export const size = 8;
export type Hit = {
  source: Source;
  id: string;
  title: string;
  excerpt: string;
  date: string;
  createdAt: string;
};
export type Batch = {
  source: Source;
  items: Hit[];
  page: number;
  more: boolean;
  total: number;
};
export const keyOf = (hit: Hit) => hit.source + "/" + hit.id;
export function mergeHits(batches: Batch[]) {
  const unique = new Map<string, Hit>();
  for (const batch of batches)
    for (const hit of batch.items) unique.set(keyOf(hit), hit);
  return [...unique.values()].sort(
    (a, b) =>
      Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
      keyOf(a).localeCompare(keyOf(b), "en"),
  );
}
