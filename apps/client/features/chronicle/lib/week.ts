import type { WeeklyChronicle, WeekMemory } from "@repo/contracts";

export function shift(day: string, delta: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}
export function monday(day: string) {
  return shift(day, -((new Date(day + "T00:00:00Z").getUTCDay() + 6) % 7));
}
export function validMonday(day: string) {
  return (
    typeof day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    day >= "1969-12-29" &&
    day < "9999" &&
    Number.isFinite(Date.parse(day)) &&
    monday(day) === day
  );
}
export const weekHref = (day: string) =>
  "/chronicle/weeks/" + monday(day) + "?day=" + day;
export const shortDay = (day: string) => day.slice(8) + "/" + day.slice(5, 7);
export const fullDay = (day: string) => shortDay(day) + "/" + day.slice(0, 4);
export const within = (w: WeeklyChronicle, day: string) =>
  day >= w.start && day < w.endExclusive && day <= w.today;
export function experienced(w: WeeklyChronicle, m: WeekMemory) {
  return (
    m.precision === "DAY" && m.occurredOn !== null && within(w, m.occurredOn)
  );
}
export function memoryDate(m: WeekMemory) {
  if (!m.occurredOn || m.precision === "UNKNOWN") return "Chưa rõ ngày";
  if (m.precision === "YEAR") return "Năm " + m.occurredOn.slice(0, 4);
  if (m.precision === "MONTH")
    return "Tháng " + m.occurredOn.slice(5, 7) + "/" + m.occurredOn.slice(0, 4);
  return fullDay(m.occurredOn);
}
export const states = {
  ACTIVE: "Hoạt động",
  PAUSED: "Tạm dừng",
  STOPPED: "Đã dừng",
  COMPLETED: "Hoàn thành",
};
export function weekModel(w: WeeklyChronicle) {
  const days = Array.from({ length: 7 }, (_, i) => shift(w.start, i));
  const journal = w.journal ?? [],
    memory = w.memory ?? [],
    habit = w.habit ?? [],
    routine = w.routine ?? [],
    project = w.project ?? [];
  const moods = journal.filter((j) => j.mood);
  const saved = memory.filter((m) => within(w, m.savedDay));
  const occurred = memory.filter((m) => experienced(w, m));
  const byId = new Map(habit.map((h) => [h.id, h]));
  const due = habit.flatMap((h) =>
    h.due.map((day) => ({ day, done: h.checked.includes(day) })),
  );
  const sessions = routine.flatMap((r) =>
    r.sessions.map((s) => ({
      ...s,
      routine: r,
      done: s.habitIds.every((id) => byId.get(id)?.checked.includes(s.day)),
    })),
  );
  const events = [
    ...journal.map((j) => ({
      day: j.day,
      at: j.createdAt,
      kind: "Nhật ký",
      href: "/journal/" + j.id,
      title: j.title || "Trang không tiêu đề",
      mood: j.mood,
      note: "",
    })),
    ...saved.map((m) => ({
      day: m.savedDay,
      at: m.createdAt,
      kind: "Ký ức",
      href: "/memories/" + m.id,
      title: m.title,
      mood: null,
      note:
        m.precision === "DAY" && m.savedDay === m.occurredOn
          ? "Đã lưu và xảy ra cùng ngày"
          : "Đã lưu · " + memoryDate(m),
    })),
    ...occurred
      .filter((m) => m.savedDay !== m.occurredOn)
      .map((m) => ({
        day: m.occurredOn!,
        at: "",
        kind: "Ký ức",
        href: "/memories/" + m.id,
        title: m.title,
        mood: null,
        note: "Đã xảy ra · Lưu " + fullDay(m.savedDay),
      })),
    ...project.flatMap((p) =>
      p.changes.map((c) => ({
        day: c.day,
        at: c.at,
        kind: "Dự án",
        href: "/projects/" + p.id,
        title: p.title,
        mood: null,
        note: states[c.state],
      })),
    ),
  ].sort(
    (a, b) =>
      a.day.localeCompare(b.day) ||
      Number(!a.at) - Number(!b.at) ||
      a.at.localeCompare(b.at) ||
      a.href.localeCompare(b.href),
  );
  const empty = [w.journal, w.memory, w.habit, w.routine, w.project].every(
    (rows) => rows?.length === 0,
  );
  return {
    days,
    journal,
    memory,
    moods,
    saved,
    occurred,
    habit,
    project,
    byId,
    due,
    sessions,
    events,
    empty,
  };
}
