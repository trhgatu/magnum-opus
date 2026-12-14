import type {
  ProjectCycleEndReason,
  ProjectCycleResponse,
} from "@repo/contracts";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { ProjectOutcomeHistory } from "@/features/project/components/project-outcome-history";
import {
  formatDateOnly,
  formatInstantDay,
} from "@/features/project/lib/cycle-dates";

const END_REASON_LABEL: Record<ProjectCycleEndReason, string> = {
  COMPLETED: "Hoàn thành",
  STOPPED: "Đã dừng",
};

export function ProjectClosedCycleCard({
  cycle,
  timeZone,
  activity,
}: {
  cycle: ProjectCycleResponse;
  timeZone: string;
  activity?: ReactNode;
}) {
  const headingId = `closed-cycle-${cycle.id}`;

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-2xl border bg-card/40 px-5 py-5 sm:px-7"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={headingId} className="font-medium">
          Cycle {cycle.cycleNumber}
        </h3>
        <span className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <time dateTime={cycle.startedAt}>
            {formatInstantDay(cycle.startedAt, timeZone)}
          </time>
          <span aria-hidden="true">→</span>
          {cycle.endedAt ? (
            <time dateTime={cycle.endedAt}>
              {formatInstantDay(cycle.endedAt, timeZone)}
            </time>
          ) : null}
          {cycle.endReason ? (
            <Badge
              variant={
                cycle.endReason === "STOPPED" ? "destructive" : "secondary"
              }
            >
              {END_REASON_LABEL[cycle.endReason]}
            </Badge>
          ) : null}
        </span>
      </header>

      <p className="font-display text-lg leading-snug">
        {cycle.intendedOutcome ?? (
          <span className="text-muted-foreground">Chưa xác định outcome</span>
        )}
      </p>

      {cycle.targetEndAt ? (
        <p className="text-xs text-muted-foreground">
          Dự kiến kết thúc{" "}
          <time dateTime={cycle.targetEndAt}>
            {formatDateOnly(cycle.targetEndAt)}
          </time>
        </p>
      ) : null}

      {cycle.closingNote ? (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-muted-foreground">
            Ghi chú khép lại
          </p>
          <p className="whitespace-pre-line text-sm leading-6">
            {cycle.closingNote}
          </p>
        </div>
      ) : null}

      {activity}

      <ProjectOutcomeHistory
        history={cycle.outcomeHistory}
        timeZone={timeZone}
      />
    </article>
  );
}
