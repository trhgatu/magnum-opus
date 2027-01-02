import type { WeeklyChronicle } from "@repo/contracts";
import type { weekModel } from "../lib/week";
import { MOOD_OPTIONS } from "@/features/mood/config/mood-labels";
import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Source, progress, sessionLabel } from "./week-parts";
import { fullDay, shortDay, memoryDate, states } from "../lib/week";
const eyebrow = "text-xs font-semibold tracking-widest text-primary uppercase";
const small = "text-sm text-muted-foreground";
const questions = [
  "Điều gì trong tuần này bạn muốn nhớ lâu hơn?",
  "Có lúc nào bạn đã thay đổi kế hoạch?",
  "Bạn muốn dành thêm thời gian cho điều gì vào tuần tới?",
];
function Group({
  title,
  value,
  children,
}: {
  title: string;
  value: string;
  children: ReactNode;
}) {
  return (
    <details className="group border-b last:border-0">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 py-2 text-sm">
        <span>{title}</span>
        <span className="text-right font-medium text-primary">
          {value}{" "}
          <ChevronDown
            aria-hidden
            className="inline size-4 group-open:rotate-180"
          />
        </span>
      </summary>
      <div className="space-y-2 pb-4 text-sm">{children}</div>
    </details>
  );
}
function Prompt() {
  const [index, setIndex] = useState(0);
  if (index < 0) return null;
  return (
    <section className="rounded-2xl bg-secondary p-5">
      <h2 className={eyebrow}>Một phút nhìn lại</h2>
      <p aria-live="polite" className="my-3 font-display text-2xl">
        {questions[index]}
      </p>
      <button
        className="mr-5 min-h-11 text-sm font-medium text-primary"
        onClick={() => setIndex((index + 1) % questions.length)}
      >
        Câu hỏi khác ↻
      </button>
      <button className="min-h-11 text-sm" onClick={() => setIndex(-1)}>
        Để sau
      </button>
    </section>
  );
}
export function WeekSummary({
  week: w,
  model,
  select,
}: {
  week: WeeklyChronicle;
  model: ReturnType<typeof weekModel>;
  select: (date: string, focus?: boolean) => void;
}) {
  const {
    journal,
    memory,
    saved,
    occurred,
    moods,
    habit,
    project,
    due,
    sessions,
  } = model;
  const offSchedule = habit.flatMap((h) =>
    h.checked.filter((d) => !h.due.includes(d)),
  );
  const dateButton = (date: string) => (
    <button
      className="min-h-11 text-primary underline"
      onClick={() => select(date, true)}
    >
      {shortDay(date)}
    </button>
  );
  return (
    <aside className="min-w-0 space-y-5">
      <section className="rounded-2xl border bg-card p-5">
        <h2
          id="week-summary"
          tabIndex={-1}
          className="scroll-mt-20 font-display text-2xl"
        >
          Cả tuần
        </h2>
        <p className={small}>Theo nguồn còn truy cập được</p>
        {w.journal && (
          <Group title="Nhật ký" value={journal.length + " trang"}>
            <p>Trang đã niêm phong, tính theo ngày viết.</p>
            {journal.map((j) => (
              <Source key={j.id} href={"/journal/" + j.id}>
                {shortDay(j.day)} · {j.title || "Trang không tiêu đề"}
              </Source>
            ))}
          </Group>
        )}
        {w.memory && (
          <Group title="Ký ức" value={saved.length + " đã lưu"}>
            <p>{occurred.length} chuyện có ngày xác định trong tuần.</p>
            {memory.map((m) => (
              <Source key={m.id} href={"/memories/" + m.id}>
                {m.title}
                <span className="block text-muted-foreground">
                  Lưu {fullDay(m.savedDay)} · {memoryDate(m)}
                </span>
              </Source>
            ))}
          </Group>
        )}
        {w.journal && (
          <Group title="Cảm xúc" value={moods.length + " bài"}>
            <p>
              {moods.length}/{journal.length} trang có nhãn ·{" "}
              {new Set(moods.map((j) => j.day)).size} ngày
            </p>
            {MOOD_OPTIONS.map((opt) => {
              const items = moods.filter((j) => j.mood === opt.value);
              return items.length ? (
                <details key={opt.value}>
                  <summary className="cursor-pointer py-3">
                    {opt.label} · {items.length} bài
                  </summary>
                  {items.map((j) => (
                    <Source key={j.id} href={"/journal/" + j.id}>
                      {shortDay(j.day)} · {j.title || "Trang không tiêu đề"}
                    </Source>
                  ))}
                </details>
              ) : null;
            })}
          </Group>
        )}
        {w.habit && (
          <Group title="Thói quen" value={progress(due, "lượt")}>
            <p>Chỉ tính lượt đến lịch. {offSchedule.length} lần ngoài lịch.</p>
            {habit.map((h) => (
              <Source key={h.id} href={"/habits/" + h.id}>
                {h.title} ·{" "}
                {h.quit
                  ? h.quit.relapses.length +
                    " lần tái diễn đã ghi nhận · " +
                    (h.quit.last
                      ? "Gần nhất " + fullDay(h.quit.last)
                      : "Bắt đầu " + fullDay(h.quit.started))
                  : progress(
                      h.due.map((d) => ({
                        done: h.checked.includes(d),
                      })),
                      "lượt",
                    )}
              </Source>
            ))}
          </Group>
        )}
        {w.routine && (
          <Group title="Nếp sinh hoạt" value={progress(sessions, "phiên")}>
            <p>Mỗi phiên đủ khi mọi thói quen đến lịch đều có dấu.</p>
            {sessions.map((s) => (
              <div className="wrap-anywhere" key={s.day + s.routine.id}>
                {dateButton(s.day)} · {s.routine.title} ·{" "}
                {sessionLabel(s.done, s.day, w.today)}
              </div>
            ))}
          </Group>
        )}
        {w.project && (
          <Group title="Dự án" value={project.length + " dự án"}>
            <p>Mỗi dự án chỉ tính một lần.</p>
            {project.map((p) => (
              <Source href={"/projects/" + p.id} key={p.id}>
                {p.title}
                {p.activeAtStart && (
                  <span className="block">Hoạt động từ đầu tuần</span>
                )}
                {p.changes.map((c, i) => (
                  <span className="block" key={i}>
                    {shortDay(c.day)} · {states[c.state]}
                  </span>
                ))}
              </Source>
            ))}
          </Group>
        )}
      </section>
      <Prompt />
    </aside>
  );
}
