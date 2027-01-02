import Link from "next/link";
import { weekHref } from "@/features/chronicle/lib/week";
import type { ChronicleResponse, ForgeTodayResponse } from "@repo/contracts";
import { Clock3, Lock } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeading } from "@/components/system/page-heading";
import { getChronicle } from "@/features/chronicle/api/chronicle";
import { ChronicleMonthNav } from "@/features/chronicle/components/chronicle-month-nav";
import { ChronicleMonthPicker } from "@/features/chronicle/components/chronicle-month-picker";
import { ChronicleOverview } from "@/features/chronicle/components/chronicle-overview";
import {
  type ChronicleMonth,
  compareMonths,
  formatChronicleMonth,
  monthOfDay,
  parseChronicleMonth,
} from "@/features/chronicle/lib/chronicle-month";
import { getToday } from "@/features/today/api/today";
import { ApiError } from "@/lib/api";

export const metadata: Metadata = {
  title: "Chronicle",
  robots: { index: false, follow: false },
};

const MONTH_REJECTED_CODES = new Set([
  "CHRONICLE_MONTH_IN_FUTURE",
  "CHRONICLE_INVALID_MONTH",
]);

function isEmptyMonth(chronicle: ChronicleResponse): boolean {
  const { habit, routine, project, journal, mood, memory } = chronicle;

  return (
    habit.buildCompletionRate === 0 &&
    habit.bestStreak === null &&
    habit.mostConsistentHabit === null &&
    habit.quitHabits.length === 0 &&
    routine.completionRate === 0 &&
    project.activeCount + project.completedCount + project.stoppedCount === 0 &&
    journal.entryCount === 0 &&
    (chronicle.currentSealedJournalCount === undefined ||
      chronicle.currentSealedJournalCount === 0) &&
    mood.dominantMood === null &&
    memory.memoryCount === 0
  );
}

/** "22:13 · 09/10/2026" theo múi giờ owner. */
function formatFrozenAt(computedAt: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("vi-VN", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date(computedAt));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((candidate) => candidate.type === type)?.value ?? "";

  return `${part("hour")}:${part("minute")} · ${part("day")}/${part("month")}/${part("year")}`;
}

/**
 * null khi API từ chối tháng (tương lai hoặc không hợp lệ theo múi giờ
 * owner) — trang chuyển về tháng hiện tại thay vì báo lỗi (KD-CHR-007).
 * redirect() hoạt động bằng cách ném lỗi nên không gọi trong try/catch.
 */
async function loadChronicle(
  month: ChronicleMonth,
): Promise<{ chronicle: ChronicleResponse; today: ForgeTodayResponse } | null> {
  try {
    const [chronicle, today] = await Promise.all([
      getChronicle(month.year, month.month),
      getToday(),
    ]);

    return { chronicle, today };
  } catch (error) {
    if (
      error instanceof ApiError &&
      MONTH_REJECTED_CODES.has(error.code ?? "")
    ) {
      return null;
    }

    throw error;
  }
}

export default async function ChronicleMonthPage({
  params,
}: {
  params: Promise<{ year: string; month: string }>;
}) {
  const { year, month } = await params;
  const requested = parseChronicleMonth(year, month);

  if (!requested) {
    redirect("/chronicle");
  }

  const loaded = await loadChronicle(requested);

  if (!loaded) {
    redirect("/chronicle");
  }

  const { chronicle, today } = loaded;
  const currentMonth = monthOfDay(today.date);

  const isCurrentMonth = compareMonths(requested, currentMonth) === 0;
  const frozenAt = formatFrozenAt(chronicle.computedAt, today.timeZone);

  return (
    <section
      className="flex flex-col gap-8"
      aria-labelledby="chronicle-heading"
    >
      <PageHeading
        id="chronicle-heading"
        eyebrow="Chronicle · Nhìn lại"
        title={formatChronicleMonth(requested)}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Bức tranh một tháng: thói quen, nếp sinh hoạt, project và những gì
              đã ghi lại.
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              {isCurrentMonth ? (
                <>
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  Đang diễn ra · tính tới hôm nay
                </>
              ) : (
                <>
                  <Lock className="size-3.5" aria-hidden="true" />
                  Đã khép lại · chốt lúc {frozenAt}
                </>
              )}
            </span>
          </span>
        }
        actions={
          <>
            <Link
              prefetch={false}
              className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
              href={weekHref(
                isCurrentMonth
                  ? today.date
                  : new Date(Date.UTC(requested.year, requested.month, 0))
                      .toISOString()
                      .slice(0, 10),
              )}
            >
              Nhìn lại tuần
            </Link>
            <ChronicleMonthNav
              month={requested}
              isCurrentMonth={isCurrentMonth}
            />
            <ChronicleMonthPicker
              month={requested}
              currentMonth={currentMonth}
            />
          </>
        }
      />

      {isEmptyMonth(chronicle) ? (
        <p className="text-sm text-muted-foreground">
          Tháng này chưa có ghi nhận nào.
        </p>
      ) : null}

      <ChronicleOverview chronicle={chronicle} />
    </section>
  );
}
