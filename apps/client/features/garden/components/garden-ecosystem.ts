import { MathUtils } from "three";
import type { Season } from "./garden-season";
import type { weatherAt } from "./garden-weather";

// Relative animation rates. Spring favours pollinators, summer pond activity.
const rates = {
  spring: {
    bird: 1.08,
    bee: 1.12,
    butterfly: 1,
    dragonfly: 0.78,
    moth: 0.82,
    firefly: 0.86,
    koi: 0.88,
  },
  summer: {
    bird: 1,
    bee: 1,
    butterfly: 1,
    dragonfly: 1,
    moth: 1,
    firefly: 1,
    koi: 1,
  },
  autumn: {
    bird: 0.91,
    bee: 0.68,
    butterfly: 0.82,
    dragonfly: 0.71,
    moth: 0.88,
    firefly: 0.72,
    koi: 0.73,
  },
  winter: {
    bird: 0.72,
    bee: 0,
    butterfly: 0,
    dragonfly: 0,
    moth: 0,
    firefly: 0.48,
    koi: 0.4,
  },
};

// Accumulate elapsed time instead of rescaling the entire flight on weather changes.
export function wildlifeClock() {
  let previous = 0,
    time = 0;
  return (elapsed: number, rate: number) => {
    const delta = elapsed - previous;
    previous = elapsed;
    time = delta < 0 ? 0 : time + delta * rate;
    return time;
  };
}

// Use blended conditions so automatic transitions follow the rendered sky.
export function ecosystem(
  season: Season,
  {
    cloud,
    rain,
    mist,
  }: Pick<ReturnType<typeof weatherAt>, "cloud" | "rain" | "mist">,
  dark = false,
) {
  const winter = season === "winter";
  const rate = rates[season];
  return {
    winter,
    autumn: season === "autumn",
    rain,
    shelter: rain >= 0.7,
    bird: rate.bird * (1 - 0.15 * mist),
    butterfly: rate.butterfly * (1 - 0.28 * cloud - 0.24 * mist),
    bee: rate.bee * (1 - 0.26 * cloud - 0.36 * rain - 0.12 * mist),
    beeScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.08, 0.55),
    dragonfly: rate.dragonfly * (1 - 0.12 * cloud - 0.28 * mist),
    moth: rate.moth * (1 - 0.16 * mist - 0.42 * rain),
    mothScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.2, 0.76),
    firefly: rate.firefly * (1 - 0.32 * rain - 0.14 * mist),
    koi: rate.koi * (dark ? 0.72 : 1) * (1 - 0.18 * rain),
    butterflyScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.12, 0.65),
    dragonflyScale: winter ? 0 : 1 - MathUtils.smoothstep(rain, 0.35, 0.9),
    glow: (0.4 + 0.6 * rate.firefly) * (1 - 0.48 * rain - 0.1 * mist),
  };
}

export type Ecosystem = ReturnType<typeof ecosystem>;
export const clearSummer = ecosystem("summer", { cloud: 0, rain: 0, mist: 0 });
