# Garden V5.0.1 rendering baseline

From the workspace root with dependencies installed, run:

```sh
pnpm --filter @repo/garden-sim build
pnpm --filter client exec playwright install chromium
pnpm --filter client benchmark:garden
```

The harness bundles GardenScene in production mode with synthetic data in a fresh
page per case. It needs no API, login or database. The camera stays at home in
daylight. Each populated case has 12 BUILD habits with 12 cared weeks and no
lanterns. CSS widths 390 and 1280 use device scales 3 and 1 respectively.
These are viewport profiles on the same machine.

## Reference run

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
