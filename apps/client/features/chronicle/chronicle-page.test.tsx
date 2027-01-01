// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ChronicleMonthPage from "@/app/(protected)/chronicle/[year]/[month]/page";

const { read } = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@/features/chronicle/api/chronicle", () => ({ getChronicle: read }));
vi.mock("@/features/today/api/today", () => ({
  getToday: async () => ({ date: "2026-10-10", timeZone: "Asia/Ho_Chi_Minh" }),
}));
vi.mock("@/components/system/page-heading", () => ({
  PageHeading: () => null,
}));
afterEach(cleanup);
it.each([0, 1, null])(
  "checks the empty state for live count %s after a zero snapshot",
  async (count) => {
    read.mockResolvedValueOnce({
      year: 2026,
      month: 9,
      computedAt: "2026-10-09T15:13:00Z",
      habit: {
        buildCompletionRate: 0,
        bestStreak: null,
        mostConsistentHabit: null,
        quitHabits: [],
      },
      routine: { completionRate: 0 },
      project: { activeCount: 0, completedCount: 0, stoppedCount: 0 },
      journal: { entryCount: 0 },
      mood: { dominantMood: null, distribution: {} },
      memory: { memoryCount: 0 },
      currentSealedJournalCount: count,
    });
    render(
      await ChronicleMonthPage({
        params: Promise.resolve({ year: "2026", month: "9" }),
      }),
    );
    expect(Boolean(screen.queryByText("Tháng này chưa có ghi nhận nào."))).toBe(
      count === 0,
    );
  },
);
