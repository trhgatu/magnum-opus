// Keep simulation time independent of refresh rate. Suspension freezes the
// clock so switching tabs doesn't skip an entire flight or gust.
export function gardenClock(compact: boolean) {
  const interval = 1000 / (compact ? 30 : 60);
  let previous: number | undefined;
  let deadline = 0;
  let elapsed = 0;
  return {
    suspend() {
      previous = undefined;
      deadline = 0;
    },
    tick(now: number, forced: boolean) {
      if (!forced && now + 1 < deadline) return;
      if (previous !== undefined) elapsed += now - previous;
      previous = now;
      deadline =
        forced || now - deadline >= interval
          ? now + interval
          : deadline + interval;
      return elapsed;
    },
  };
}

// Step down after sustained pressure and recover more slowly to avoid resizing
// the drawing buffer back and forth during a short orbit or shader compilation.
export function resolutionScale(compact: boolean, maximum: number) {
  let ratio = maximum;
  let slow = 0;
  let samples = 0;
  let stalls = 0;
  let fast = 0;
  return (delta: number) => {
    if (delta <= 0) {
      slow = samples = fast = stalls = 0;
      return ratio;
    }
    // A single on-time frame should not hide a run of missed deadlines.
    samples++;
    stalls = delta > 100 ? stalls + 1 : 0;
    if (delta > (compact ? 46 : 27)) slow++;
    fast = delta < (compact ? 39 : 20) ? fast + 1 : 0;
    if (stalls === 3 || (samples === 8 && slow >= 6)) {
      ratio = Math.max(Math.min(maximum, 0.75), ratio - 0.25);
      fast = slow = samples = stalls = 0;
    } else if (fast >= (compact ? 150 : 300)) {
      ratio = Math.min(maximum, ratio + 0.25);
      fast = 0;
    }
    if (samples === 8) samples = slow = 0;
    return ratio;
  };
}
