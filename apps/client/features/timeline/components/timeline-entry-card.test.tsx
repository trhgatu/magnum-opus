// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { TimelineEntryCard } from "./timeline-entry-card";

afterEach(cleanup);

const entry = {
  id: "marker",
  entryType: "JOURNAL_SEALED" as const,
  occurredOn: "2026-12-31T00:00:00Z",
  memoryDate: null,
  title: null,
  sourceId: "journal",
  sourceExists: true,
};

it("keeps an untitled journal accessible", () => {
  render(<TimelineEntryCard entry={entry} />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "/journal/journal");
  expect(screen.getByText("Chưa có tiêu đề")).toBeVisible();
});

it.each([
  ["DAY", "2024-02-29", "29 tháng 2, 2024"],
  ["MONTH", "2024-08-01", "Tháng 8, 2024"],
  ["YEAR", "2018-01-01", "Năm 2018"],
  ["UNKNOWN", null, "Không rõ thời gian"],
] as const)(
  "renders %s without inventing a time",
  (precision, value, label) => {
    const { container } = render(
      <TimelineEntryCard
        entry={{
          ...entry,
          entryType: "MEMORY_CREATED",
          memoryDate: { value, precision },
        }}
      />,
    );
    expect(screen.getByText(label)).toBeVisible();
    expect(container.querySelector("time")).toBeNull();
    expect(container).not.toHaveTextContent("2026");
  },
);

it("never renders a stale title or link for an unavailable source", () => {
  render(
    <TimelineEntryCard
      entry={{ ...entry, sourceExists: false, title: "Private" }}
    />,
  );
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.queryByText("Private")).toBeNull();
  expect(screen.getByText("Không khả dụng")).toBeVisible();
});
