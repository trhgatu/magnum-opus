"use client";
import type { WeeklyChronicle, WeekSection } from "@repo/contracts";
import { useState, useRef, useEffect } from "react";
import { moodOption } from "@/features/mood/config/mood-labels";
import { readWeek } from "../actions/week";
import { weekModel, weekHref, shortDay } from "../lib/week";
import { WeekNav, dateNames } from "./week-nav";
import { WeekSummary } from "./week-summary";
import { Source, progress, sessionLabel } from "./week-parts";
const nav =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border bg-card px-3 text-sm hover:bg-muted";
const eyebrow = "text-xs font-semibold tracking-widest text-primary uppercase";
const small = "text-sm text-muted-foreground";
const labels = {
  journal: "Nhật ký",
  memory: "Ký ức",
  habit: "Thói quen",
  routine: "Nếp sinh hoạt",
  project: "Dự án",
};
const sources: WeekSection[] = [
  "journal",
  "memory",
  "habit",
  "routine",
  "project",
];
function Timeline({
  items,
  zone,
}: {
  items: ReturnType<typeof weekModel>["events"];
  zone: string;
}) {
  const [limit, setLimit] = useState(10);
  const clock = new Intl.DateTimeFormat("vi-VN", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <>
      <ol className="ml-2 border-l pl-5">
        {items.slice(0, limit).map((event) => (
          <li
            key={event.href + event.at}
            className="relative border-b py-3 before:absolute before:top-7 before:-left-[25px] before:size-2 before:rounded-full before:bg-primary"
          >
            <Source href={event.href}>
              <span className={eyebrow}>{event.kind}</span>
              <span className="my-1 block font-display text-2xl">
                {event.title}
              </span>
              <span className={small}>
                {[
                  event.at ? clock.format(new Date(event.at)) : "Trong ngày",
                  event.note,
                  event.mood && moodOption(event.mood).label,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Source>
          </li>
        ))}
      </ol>
      {items.length > limit && (
        <button className={nav} onClick={() => setLimit(limit + 10)}>
          Xem thêm
        </button>
      )}
    </>
  );
}

type Props = { initial: WeeklyChronicle; owner: string; requested?: string };
export function WeeklyReflection({ initial, owner, requested }: Props) {
  const [w, setWeek] = useState(initial);
  const model = weekModel(w);
  const { days, events, habit, sessions, byId, due, empty } = model;
  const current = w.today < w.endExclusive;
  const [day, setDay] = useState(() =>
    requested && days.includes(requested) && requested <= w.today
      ? requested
      : current
        ? w.today
        : (events.at(-1)?.day ?? w.start),
  );
  const [pending, setPending] = useState<WeekSection | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [notice, setNotice] = useState("");
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const generation = useRef(0);
  const start = w.start;
  // Cover private results before switching tabs. Never reveal the old DOM while revalidating.
  useEffect(() => {
    const node = root.current!;
    const invalidate = () => {
      generation.current++;
    };
    const cover = () => {
      if (blocked) return;
      invalidate();
      node.style.visibility = "hidden";
    };
    async function resume() {
      if (blocked) return;
      cover();
      if (document.hidden) return;
      const seq = generation.current;
      const fresh = await readWeek(start, owner).catch(() => "failed" as const);
      if (seq !== generation.current) return;
      if (fresh === "session" || fresh === "invalid") {
        window.location.reload();
        return;
      }
      setPending(null);
      if (fresh === "failed") {
        setBlocked(true);
      } else {
        setBlocked(false);
        setWeek(fresh);
        if (
          fresh.timeZone !== initial.timeZone ||
          fresh.today !== initial.today
        )
          setNotice("Ngày hoặc múi giờ đã thay đổi. Tuần đã được cập nhật.");
        setDay((d) => (d > fresh.today ? fresh.today : d));
      }
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) void resume();
    }
    function tick() {
      if (
        !document.hidden &&
        new Intl.DateTimeFormat("en-CA", { timeZone: initial.timeZone }).format(
          new Date(),
        ) !== initial.today
      )
        window.location.reload();
    }
    const timer = setInterval(tick, 60000);
    window.addEventListener("pagehide", cover);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", resume);
    return () => {
      invalidate();
      clearInterval(timer);
      window.removeEventListener("pagehide", cover);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [owner, start, initial, blocked]);
  useEffect(() => {
    if (root.current && !document.hidden) root.current.style.visibility = "";
  }, [w, blocked]);
  async function retry(key: WeekSection) {
    const seq = ++generation.current;
    setPending(key);
    const fresh = await readWeek(start, owner, key).catch(
      () => "failed" as const,
    );
    if (seq !== generation.current) return;
    setPending(null);
    if (fresh === "session" || fresh === "invalid") {
      window.location.reload();
      return;
    }
    if (fresh === "failed") {
      setNotice("Chưa thể tải lại. Hãy thử lại sau.");
      return;
    }
    if (fresh.today !== w.today || fresh.timeZone !== w.timeZone) {
      window.location.reload();
      return;
    }
    setWeek(
      key === "routine" || key === "habit"
        ? { ...w, habit: fresh.habit, routine: fresh.routine }
        : { ...w, [key]: fresh[key] },
    );
    setNotice(
      fresh[key] === null
        ? "Chưa tải được " + labels[key]
        : "Đã cập nhật " + labels[key],
    );
  }
  function select(date: string, focus = false) {
    setDay(date);
    window.history.replaceState(null, "", weekHref(date));
    if (focus) heading.current?.focus();
  }
  const index = days.indexOf(day);

  const failures = sources.filter(
    (k) => w[k] === null && !(k === "routine" && w.habit === null),
  );
  const selected = events.filter((e) => e.day === day);
  const dayHabits = habit.filter(
    (h) =>
      h.due.includes(day) ||
      h.checked.includes(day) ||
      h.quit?.relapses.includes(day),
  );
  const daySessions = sessions.filter((s) => s.day === day);
  return (
    <section
      ref={root}
      aria-label="Nhìn lại tuần"
      className="min-w-0 space-y-6"
    >
      {blocked ? (
        <p role="alert">
          Chưa xác minh được phiên.{" "}
          <button className={nav} onClick={() => window.location.reload()}>
            Thử lại
          </button>
        </p>
      ) : (
        <>
          <WeekNav week={w} day={day} model={model} select={select} />
          <div role="status" className="space-y-2 empty:hidden">
            {notice}
            {failures.map((k) => (
              <div key={k} className="rounded-xl bg-secondary px-4 py-2">
                Chưa tải được {labels[k]}
                {k === "journal"
                  ? " và cảm xúc"
                  : k === "habit"
                    ? " và nếp sinh hoạt"
                    : ""}
                .{" "}
                <button
                  className="min-h-11 underline"
                  disabled={!!pending}
                  onClick={() => retry(k)}
                >
                  {pending === k ? "Đang tải…" : "Thử lại"}
                </button>
              </div>
            ))}
          </div>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-center justify-between">
                <h2
                  ref={heading}
                  tabIndex={-1}
                  aria-live="polite"
                  className="font-display text-3xl"
                >
                  {dateNames[index]}, {shortDay(day)}
                </h2>
                <a
                  className="py-3 text-sm text-primary underline lg:hidden"
                  href="#week-summary"
                >
                  Tổng quan ↓
                </a>
              </div>
              {empty ? (
                <p>Tuần này chưa có ghi nhận nào.</p>
              ) : (
                <>
                  {!selected.length &&
                    !dayHabits.length &&
                    !daySessions.length && (
                      <p className={small}>
                        {failures.length
                          ? "Chưa đủ dữ liệu cho ngày này."
                          : "Ngày này chưa có mốc được ghi lại."}
                      </p>
                    )}
                  <Timeline key={day} items={selected} zone={w.timeZone} />
                  {!!dayHabits.length && (
                    <section className="rounded-2xl border bg-card p-5">
                      <h3 className={eyebrow}>
                        Rèn luyện ·{" "}
                        {progress(
                          due.filter((x) => x.day === day),
                          "lượt",
                        )}
                      </h3>
                      {dayHabits.map((h) => (
                        <Source key={h.id} href={"/habits/" + h.id}>
                          {h.title} ·{" "}
                          {h.quit
                            ? h.quit.relapses.filter((d) => d === day).length +
                              " lần tái diễn"
                            : !h.due.includes(day)
                              ? "Ngoài lịch"
                              : h.checked.includes(day)
                                ? "Đã ghi dấu"
                                : day === w.today
                                  ? "Còn thời gian"
                                  : "Chưa ghi dấu"}
                        </Source>
                      ))}
                      {daySessions.map((s) => (
                        <div key={s.routine.id} className="border-t py-2">
                          <Source href={"/routines/" + s.routine.id}>
                            {s.routine.title} ·{" "}
                            {sessionLabel(s.done, s.day, w.today)}
                          </Source>
                          {s.habitIds.map((id) => (
                            <p key={id} className={small + " wrap-anywhere"}>
                              {byId.get(id)?.title} ·{" "}
                              {byId.get(id)?.checked.includes(day)
                                ? "Đã ghi"
                                : "Chưa ghi"}
                              {daySessions.filter((item) =>
                                item.habitIds.includes(id),
                              ).length > 1
                                ? " · Dùng chung"
                                : ""}
                            </p>
                          ))}
                        </div>
                      ))}
                    </section>
                  )}
                </>
              )}
            </div>
            <WeekSummary week={w} model={model} select={select} />
          </div>
        </>
      )}
    </section>
  );
}
