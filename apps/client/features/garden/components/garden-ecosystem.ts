import { MathUtils } from "three";
import type { Season } from "./garden-season";
import type { weatherAt } from "./garden-weather";

// Use blended conditions so automatic transitions follow the rendered sky.
export function ecosystem(
  season: Season,
  {
    cloud,
    rain,
    mist,
  }: Pick<ReturnType<typeof weatherAt>, "cloud" | "rain" | "mist">,
) {
  const winter = season === "winter";
  const warmth = winter
    ? 0.76
    : season === "autumn"
      ? 0.86
      : season === "spring"
        ? 0.96
        : 1;
  return {
    winter,
    shelter: rain >= 0.7,
    bird: warmth * (1 - 0.15 * mist),
    butterfly: warmth * (1 - 0.28 * cloud - 0.24 * mist),
    bee: warmth * (1 - 0.26 * cloud - 0.36 * rain - 0.12 * mist),
    beeScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.08, 0.55),
    dragonfly: warmth * (1 - 0.12 * cloud - 0.28 * mist),
    butterflyScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.12, 0.65),
    dragonflyScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.35, 0.9),
    glow: (season === "summer" ? 1 : 0.9) * (1 - 0.48 * rain - 0.1 * mist),
  };
}

export type Ecosystem = ReturnType<typeof ecosystem>;
export const clearSummer = ecosystem("summer", { cloud: 0, rain: 0, mist: 0 });
