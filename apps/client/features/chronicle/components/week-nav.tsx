import type { WeeklyChronicle } from "@repo/contracts";
import type { weekModel } from "../lib/week";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { chronicleHref, monthOfDay } from "../lib/chronicle-month";
import { shift, weekHref, fullDay, shortDay } from "../lib/week";
const nav =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border bg-card px-3 text-sm hover:bg-muted";
const eyebrow = "text-xs font-semibold tracking-widest text-primary uppercase";
const small = "text-sm text-muted-foreground";
export const dateNames = [
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
  "Chủ nhật",
];
export function WeekNav({
  day,
  week: w,
  model,
  select,
}: {
  day: string;
  week: WeeklyChronicle;
  model: ReturnType<typeof weekModel>;
  select: (date: string, focus?: boolean) => void;
}) {
  const { start } = w;
  const { days, events } = model;
  const current = w.today < w.endExclusive;
  const next = shift(day, 7);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className={eyebrow}>Chronicle · Nhìn lại tuần</p>
          <h1 className="font-display text-3xl tracking-tight sm:text-5xl">
            {start.slice(0, 4) === days[6].slice(0, 4)
              ? shortDay(start)
              : fullDay(start)}{" "}
            – {fullDay(days[6])}
          </h1>
          <p className={small}>
            {current
              ? "Đang diễn ra · Đến " + shortDay(w.today)
              : "Đọc lại từ nguồn hiện tại"}{" "}
            · {w.timeZone}
          </p>
        </div>
        <nav
          aria-label="Chuyển tuần"
          className="flex flex-wrap items-center gap-2"
        >
          {start > "1969-12-29" && (
            <Link
              prefetch={false}
              className={nav}
              aria-label="Tuần trước"
              href={weekHref(shift(day, -7))}
            >
              <ArrowLeft className="size-4" />
            </Link>
          )}
          <Link prefetch={false} href={weekHref(w.today)} className={nav}>
            Tuần này
          </Link>
          {!current ? (
            <Link
              prefetch={false}
              aria-label="Tuần sau"
              className={nav}
              href={weekHref(next > w.today ? w.today : next)}
            >
              <ArrowRight className="size-4" />
            </Link>
          ) : (
            <button
              aria-label="Tuần sau"
              disabled
              className={nav + " opacity-40"}
            >
              <ArrowRight className="size-4" />
            </button>
          )}
          <form
            key={day}
            className="flex max-w-full gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              const value = new FormData(e.currentTarget).get("date");
              if (typeof value !== "string" || !value) return;
              if (days.includes(value)) select(value, true);
              else window.location.assign(weekHref(value));
            }}
          >
            <input
              name="date"
              required
              type="date"
              className={nav + " min-w-0 max-w-full"}
              aria-label="Đến ngày"
              min="1970-01-01"
              max={w.today}
              defaultValue={day}
            />
            <button className={nav}>Xem</button>
          </form>
          {day >= "1970-01-01" && (
            <Link
              prefetch={false}
              className={nav}
              href={chronicleHref(monthOfDay(day))}
            >
              Tháng {Number(day.slice(5, 7))}
            </Link>
          )}
        </nav>
      </header>
      <div>
        <nav
          aria-label="Chọn ngày"
          className="grid grid-cols-[repeat(7,minmax(44px,1fr))] overflow-x-auto rounded-2xl border bg-card p-1"
        >
          {days.map((date, i) => (
            <button
              type="button"
              key={date}
              className="flex flex-col items-center gap-1 rounded-xl py-2 text-xs outline-offset-[-3px] hover:bg-muted disabled:text-muted-foreground aria-current:ring-1 aria-current:ring-primary aria-current:ring-inset aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              disabled={date > w.today}
              aria-label={
                dateNames[i] +
                " " +
                fullDay(date) +
                (date > w.today ? " chưa tới" : "")
              }
              aria-current={date === w.today ? "date" : undefined}
              aria-pressed={day === date}
              onClick={() => select(date)}
            >
              {i === 6 ? "CN" : "T" + (i + 2)}
              <span className="font-display text-2xl">{date.slice(8)}</span>
              <span className="h-4 text-[10px]">
                {date > w.today
                  ? "Sắp tới"
                  : date === w.today
                    ? events.some((e) => e.day === date)
                      ? "Nay ●"
                      : "Nay"
                    : events.some((e) => e.day === date)
                      ? "●"
                      : ""}
              </span>
            </button>
          ))}
        </nav>
        <p className="mt-2 text-xs text-muted-foreground">
          ● Có mốc nhật ký, ký ức hoặc dự án
        </p>
      </div>
    </>
  );
}
