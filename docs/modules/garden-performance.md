# Garden rendering benchmarks

From the workspace root with dependencies installed, run:

```sh
pnpm --filter @repo/garden-sim build
pnpm --filter client exec playwright install chromium
pnpm --filter client benchmark:garden
```

The harness bundles GardenScene in production mode with synthetic data in a fresh
page per case. It needs no API, login or database. The camera stays at home in
daylight. Each populated case has 12 BUILD habits with 12 or 261 cared weeks and no
lanterns. CSS widths 390 and 1280 use device scales 3 and 1 respectively.
These are viewport profiles on the same machine.

## V5.8.7.1 workload

Keep the observation window open for at least one gust (6.2 seconds) and
five post-mount submissions. The JSON reports the actual window from the first
submit through the last included submit. Median and p95 use nearest rank on
consecutive post-mount intervals. With five samples there are only four
intervals, so p95 is the slowest interval. Treat sparse results as diagnostic.
Adaptive resolution can change the canvas size during the run. The reported
pixel dimensions are the final snapshot.

For device validation, use a production build with the same test garden.
Record a browser performance trace on a phone and desktop, noting GPU, browser,
viewport, pixel ratio and power mode. After loading, record 30 seconds each
at home, while orbiting and at close zoom. Repeat three times with motion
enabled. Inspect presented frames and long gaps against the 33.3 ms compact
and 16.7 ms desktop targets. Compare twig silhouettes, shadows and pond
reflections through the zoom transition. Keep these traces separate from
the headless submission timings.

### Distant twig comparison

Windows, Chromium 153.0.8010.12, ANGLE SwiftShader. Each cell shows one
run on 93d91b0 followed by one with four sides per distant twig instead
of five. Both used the updated benchmark. Near twigs retain eight sides.

| CSS px | Weeks | Samples | Peak triangles    | Median interval ms | p95 interval ms |
| ------ | ----- | ------- | ----------------- | ------------------ | --------------- |
| 390    | empty | 18      | 890152 → 890152   | 260 → 255          | 399.8 → 486.1   |
| 390    | 12    | 9       | 1523086 → 1474690 | 462.8 → 461.3      | 674.8 → 680.3   |
| 390    | 261   | 5       | 2857378 → 2563126 | 1245.3 → 1016.4    | 1519 → 1563     |
| 1280   | empty | 9       | 1091900 → 1091900 | 450.1 → 494.9      | 804.2 → 729.4   |
| 1280   | 12    | 5       | 2074816 → 2026420 | 823.3 → 797.8      | 1116.7 → 1099   |
| 1280   | 261   | 5       | 3419908 → 3124504 | 1621.2 → 1545.6    | 2133.7 → 1875.3 |

Peak calls stayed at 55 empty and 203 populated. The long-history case
submitted 10.3% fewer peak triangles at 390 px and 8.6% fewer at 1280 px.
The compact p95 increased even for the empty control. These samples cannot
establish a consistent frame pacing improvement.

## Historical reference run

Garden V4.9 b32a446, Windows, headless Chromium 153.0.8010.12, ANGLE SwiftShader.
Timings and heap are a single sample. Peak calls and triangles matched across
two runs. Compare on the same renderer and browser version.

| Width | Trees | Canvas   | First submit ms | Samples | Render FPS | Peak calls | Peak triangles | JS heap MiB | Geometries / textures |
| ----- | ----- | -------- | --------------: | ------: | ---------: | ---------: | -------------: | ----------: | --------------------- |
| 390   | 0     | 487x450  |             653 |      15 |       3.08 |         53 |        1116832 |        17.3 | 30 / 10               |
| 390   | 12    | 487x450  |             896 |       7 |       1.39 |        319 |        1899748 |        22.0 | 70 / 11               |
| 1280  | 0     | 1280x620 |            1121 |       8 |       1.64 |         53 |        1545968 |         6.5 | 30 / 10               |
| 1280  | 12    | 1280x620 |            1274 |       4 |       0.97 |        319 |        2737009 |         8.3 | 70 / 11               |

First submit measures React mount through the first renderer return, excluding
bundle loading and GPU completion. The following gust-duration window measures
outer render submissions per second including intentional throttling. Three
counters include nested reflection and shadow work. The first frame is excluded
from peaks. The JS heap snapshot varies with garbage collection and excludes
GPU memory. Geometry and texture counts describe allocated Three resources.
SwiftShader timings cannot predict phone FPS. Repeat on target hardware before
making quality decisions. Keep this diagnostic outside blocking CI thresholds.

## Next experiments

- Profile per-tree batches and shadow passes first. Adding 12 habits raised
  peak calls by 266 at both widths while geometry counts grew by 40. Compare
  draw calls before and after sharing compatible batches across trees.
- Isolate background geometry by layer. Even the empty case exceeds one
  million submitted triangles. Test distance-based detail on the heaviest
  layers and compare silhouettes at home and close zoom.
- Keep the route bundle check separate. Run the client production build and
  verify:performance for V5.0.3. V4.9 measured 529.2 KiB against 530 KiB.
