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
  title: null,
  sourceId: "journal",
  sourceExists: true,
};

it("keeps an untitled journal accessible", () => {
  render(<TimelineEntryCard entry={entry} />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "/journal/journal");
  expect(screen.getByText("Chưa có tiêu đề")).toBeVisible();
});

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
