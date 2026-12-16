import { expect, it } from "vitest";
import { formatDayLabel, gardenHref } from "./garden-date";

it("uses the owner's day for both week links and date input", () => {
  expect(gardenHref("2024-02-29", "2024-03-01")).toBe("/garden?at=2024-02-29");
  expect(gardenHref("2024-03-01", "2024-03-01")).toBe("/garden");
  expect(gardenHref("2024-03-06", "2024-03-01")).toBe("/garden");
  expect(formatDayLabel("2024-02-29")).toBe("29/02/2024");
});
