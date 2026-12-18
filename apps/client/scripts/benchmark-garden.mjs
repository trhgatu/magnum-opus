import { chromium } from "@playwright/test";
import { build } from "esbuild";

// Bundle the actual scene in memory. No Next server, credentials or API needed.
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `
      import { createRoot } from "react-dom/client";
      import GardenScene from "./features/garden/components/garden-scene";
      import { gustDuration } from "./features/garden/components/garden-air";
      window.mountGarden = (count, history) => {
        const weeks = Array.from({length: history}, (_, i) => ({
          start: new Date(Date.UTC(2026, 2, 30 + (i-history) * 7)).toISOString().slice(0,10),
          status: "CARED", scarred: false,
        }));
        const trees = Array.from({length: count}, (_, i) => ({
          id: "tree-" + i, subjectKind: "HABIT", subjectId: "habit-" + i,
          variant: "BUILD", name: "Habit " + i, nameAtPlanting: "Habit " + i,
          bed: null, simVersion: 1, plantedOn: weeks[0].start, weeks, weeds: i % 3,
        }));
        createRoot(document.querySelector("main")).render(
          <GardenScene trees={trees} lanterns={[]} today="2026-03-30"
            light={0.8} selection={null} onSelect={() => {}} />
        );
        return gustDuration;
      };
    `,
  },
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  bundle: true,
  minify: true,
  write: false,
  outfile: "garden.js",
});

async function measure(browser, width, count, history) {
  const page = await browser.newPage({
    viewport: { width, height: 850 },
    deviceScaleFactor: width < 640 ? 3 : 1,
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  try {
    await page.setContent(
      "<style>body{margin:0}canvas{display:block;width:100%;height:clamp(360px,62vw,620px)}</style><main></main>",
    );
    await page.evaluate(() => {
      window.framesLog = [];
      window.__THREE_DEVTOOLS__ = new EventTarget();
      window.__THREE_DEVTOOLS__.addEventListener(
        "observe",
        ({ detail: renderer }) => {
          if (!renderer.isWebGLRenderer) return;
          const { info } = renderer;
          const render = renderer.render.bind(renderer);
          // Include shadow and pond passes, but count only outer renders as frames.
          info.autoReset = false;
          let nested = false;
          renderer.render = (...args) => {
            if (nested) return render(...args);
            nested = true;
            info.reset();
            render(...args);
            nested = false;
            window.framesLog.push({
              time: performance.now(),
              calls: info.render.calls,
              triangles: info.render.triangles,
              ...info.memory,
            });
          };
        },
      );
    });
    for (const file of bundle.outputFiles) {
      if (file.path.endsWith(".js"))
        await page.addScriptTag({ content: file.text });
      else await page.addStyleTag({ content: file.text });
    }
    const session = await page.context().newCDPSession(page);
    const { start, duration } = await page.evaluate(
      ([n, weeks]) => ({
        start: performance.now(),
        duration: window.mountGarden(n, weeks),
      }),
      [count, history],
    );
    await page.waitForFunction(() => window.framesLog.length > 0, null, {
      timeout: 30000,
    });
    await page.waitForTimeout(duration);
    // Software rendering can produce just one interval during the first gust.
    await page.waitForFunction(() => window.framesLog.length >= 6, null, {
      timeout: 60000,
    });
    const heap = await session.send("Runtime.getHeapUsage");
    const { frames, pixels, gpu } = await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const gl = canvas.getContext("webgl2");
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        frames: window.framesLog,
        pixels: [canvas.width, canvas.height],
        gpu: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      };
    });
    const [first, ...active] = frames.filter(
      (f, i) => i < 6 || f.time <= frames[0].time + duration,
    );
    const last = active.at(-1);
    const intervals = active
      .slice(1)
      .map((f, i) => f.time - active[i].time)
      .sort((a, b) => a - b);
    const percentile = (p) =>
      Number(intervals[Math.ceil(p * intervals.length) - 1].toFixed(2));
    const peak = (key) => Math.max(...active.map((f) => f[key]));
    return {
      width,
      count,
      weeksPerTree: count ? history : 0,
      medianIntervalMs: percentile(0.5),
      p95IntervalMs: percentile(0.95),
      pixels,
      gpu,
      firstSubmitMs: Math.round(first.time - start),
      firstCalls: first.calls,
      samples: active.length,
      windowMs: Math.round(last.time - first.time),
      renderFps: Number(
        ((1000 * (active.length - 1)) / (last.time - active[0].time)).toFixed(
          2,
        ),
      ),
      peakCalls: peak("calls"),
      peakTriangles: peak("triangles"),
      jsHeapMiB: Number((heap.usedSize / 1048576).toFixed(1)),
      geometries: last.geometries,
      textures: last.textures,
    };
  } finally {
    await page.close();
    if (errors.length) throw new Error(errors.join("\n"));
  }
}

const browser = await chromium.launch();
try {
  console.log("Chromium", browser.version());
  for (const width of [390, 1280]) {
    for (const [count, history] of [
      [0, 12],
      [12, 12],
      [12, 261],
    ])
      console.log(
        JSON.stringify(await measure(browser, width, count, history)),
      );
  }
} finally {
  await browser.close();
}
