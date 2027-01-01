import type { TimelineEntryResponse } from "@repo/contracts";
import { TimelineEntryCard } from "./timeline-entry-card";

export function TimelineEntries({
  entries,
}: {
  entries: TimelineEntryResponse[];
}) {
  const boundary = entries.findIndex(
    (entry) => entry.sourceExists && entry.memoryDate?.precision === "UNKNOWN",
  );
  const cards = entries.map((entry, index) => (
    <TimelineEntryCard
      key={entry.id}
      entry={entry}
      index={index}
      isLast={index === entries.length - 1 || index === boundary - 1}
    />
  ));
  return (
    <div className="relative flex flex-col gap-4">
      {boundary === -1 ? (
        cards
      ) : (
        <>
          {cards.slice(0, boundary)}
          <h2 className="mt-4 border-t pt-5 text-sm font-semibold text-muted-foreground">
            Ký ức chưa rõ thời gian
          </h2>
          {cards.slice(boundary)}
        </>
      )}
    </div>
  );
}
