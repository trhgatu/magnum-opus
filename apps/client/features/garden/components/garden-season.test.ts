import { expect, it } from "vitest";
import { blossomSpray, gardenSeason } from "./garden-season";

it("selects seasons from the displayed date without shifting calendar days", () => {
  const seasons = [
    "winter",
    "winter",
    "spring",
    "spring",
    "spring",
    "summer",
    "summer",
    "summer",
    "autumn",
    "autumn",
    "autumn",
    "winter",
  ];
  seasons.forEach((season, i) => {
    const month = String(i + 1).padStart(2, "0");
    expect(gardenSeason(`2024-${month}-01`, "calendar")).toBe(season);
  });
  expect(gardenSeason("2024-02-29", "calendar")).toBe("winter");
  expect(gardenSeason("2026-12-31", "summer")).toBe("summer");
});

it("anchors five petals to a single branch tip with complete UVs and normals", () => {
  const shape = blossomSpray();
  const positions = shape.getAttribute("position");
  let anchors = 0;
  for (let i = 0; i < positions.count; i++) {
    if (
      positions.getX(i) === 0 &&
      positions.getY(i) === 0 &&
      positions.getZ(i) === 0
    )
      anchors++;
  }
  expect(anchors).toBe(5);
  for (const attribute of Object.values(shape.attributes)) {
    expect(attribute.count).toBe(positions.count);
    expect(attribute.array.every(Number.isFinite)).toBe(true);
  }
  expect(shape.getIndex()!.array.every((i) => i < positions.count)).toBe(true);
  shape.dispose();
});
