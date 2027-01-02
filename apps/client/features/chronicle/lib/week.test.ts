import { it, expect } from "vitest";
import type { WeeklyChronicle, WeekMemory } from "@repo/contracts";
import { weekModel, weekHref, validMonday, memoryDate } from "./week";

const empty: WeeklyChronicle = {
  start: "2026-12-28",
  endExclusive: "2027-01-04",
  today: "2027-01-01",
  timeZone: "Asia/Bangkok",
  asOf: "2027-01-01T08:00:00Z",
  journal: [],
  memory: [],
  habit: [],
  routine: [],
  project: [],
};
const first: WeekMemory = {
  id: "1",
  title: "Memory",
  createdAt: "2026-12-28T00:00:00Z",
  savedDay: empty.start,
  occurredOn: empty.start,
  precision: "DAY",
};
it("links the selected day to the correct Monday across years", () => {
  expect(weekHref("2027-01-03")).toBe(
    "/chronicle/weeks/2026-12-28?day=2027-01-03",
  );
  expect(weekHref("2027-01-04")).toContain("/2027-01-04?");
  expect(validMonday("2026-02-30")).toBe(false);
  expect(validMonday("2026-12-28")).toBe(true);
});
it("distinguishes empty results from a failed read", () => {
  expect(weekModel(empty).empty).toBe(true);
  expect(weekModel({ ...empty, memory: null }).empty).toBe(false);
});
it("counts a same-day memory once and never invents a day for partial dates", () => {
  const year: WeekMemory = {
    ...first,
    id: "2",
    precision: "YEAR",
    occurredOn: "2027-01-01",
  };
  const result = weekModel({ ...empty, memory: [first, year] });
  expect(result.saved).toHaveLength(2);
  expect(result.occurred).toEqual([first]);
  expect(result.events).toHaveLength(2);
  expect(memoryDate(year)).toBe("Năm 2027");
});
it("keeps two roles on separate days without duplicating the source", () => {
  const model = weekModel({
    ...empty,
    memory: [{ ...first, occurredOn: "2026-12-30" }],
  });
  expect(model.events.map((e) => e.day)).toEqual(["2026-12-28", "2026-12-30"]);
  expect(model.memory).toHaveLength(1);
});
it("does not count off-schedule marks or shared memberships twice", () => {
  const day = empty.start;
  const model = weekModel({
    ...empty,
    habit: [
      {
        id: "a",
        title: "A",
        due: [day, "2026-12-29"],
        checked: [day, "2026-12-30"],
        quit: null,
      },
    ],
    routine: ["r1", "r2"].map((id) => ({
      id,
      title: id,
      sessions: [{ day, habitIds: ["a"] }],
    })),
  });
  expect(model.sessions.map((s) => s.done)).toEqual([true, true]);
  expect(model.due.map((d) => d.done)).toEqual([true, false]);
});
