import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDayLabel, gardenHref } from "../lib/garden-date";
import { GardenDateInput } from "./garden-date-input";

function shiftDay(day: string, amount: number): string {
  const shifted = new Date(
    Date.parse(`${day}T00:00:00.000Z`) + amount * 86_400_000,
  );
  return shifted.toISOString().slice(0, 10);
}

export function GardenTimeline({
  today,
  ownerToday,
}: {
  today: string;
  ownerToday: string;
}) {
  const isTimeTravel = today < ownerToday;
  const previousWeek = shiftDay(today, -7);
  const nextWeek = shiftDay(today, 7);

  return (
    <nav
      aria-label="Mốc thời gian của khu vườn"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={gardenHref(previousWeek, ownerToday)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ChevronLeft aria-hidden="true" />7 ngày trước
        </Link>

        <label className="inline-flex items-center gap-2 rounded-md border bg-background px-2.5 py-1 text-sm">
          <CalendarDays
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <span className="sr-only">Xem khu vườn tại ngày</span>
          <GardenDateInput today={today} ownerToday={ownerToday} />
        </label>

        {isTimeTravel ? (
          <Link
            href={gardenHref(nextWeek, ownerToday)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            7 ngày sau
            <ChevronRight aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-40",
            )}
          >
            7 ngày sau
            <ChevronRight aria-hidden="true" />
          </span>
        )}
      </div>

      {isTimeTravel ? (
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            Đang xem ngày {formatDayLabel(today)}
          </span>
          <Link
            href="/garden"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <RotateCcw aria-hidden="true" />
            Về hôm nay
          </Link>
        </div>
      ) : null}
    </nav>
  );
}
