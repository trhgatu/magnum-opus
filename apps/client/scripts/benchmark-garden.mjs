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
      window.mountGarden = (count) => {
        const weeks = Array.from({length: 12}, (_, i) => ({
          start: new Date(Date.UTC(2026, 0, 5 + i * 7)).toISOString().slice(0,10),
          status: "CARED", scarred: false,
        }));
        const trees = Array.from({length: count}, (_, i) => ({
          id: "tree-" + i, subjectKind: "HABIT", subjectId: "habit-" + i,
          variant: "BUILD", name: "Habit " + i, nameAtPlanting: "Habit " + i,
          bed: null, simVersion: 1, plantedOn: "2026-01-05", weeks, weeds: i % 3,
        }));
        createRoot(document.querySelector("main")).render(
          <GardenScene trees={trees} lanterns={[]} today="2026-03-30"
            light={0.8} selectedId={null} onSelect={() => {}} />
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

async function measure(browser, width, count) {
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
      (n) => ({
        start: performance.now(),
        duration: window.mountGarden(n),
      }),
      count,
    );
    await page.waitForFunction(() => window.framesLog.length > 0, null, {
      timeout: 30000,
    });
    await page.waitForTimeout(duration);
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
      (f) => f.time <= frames[0].time + duration,
    );
    if (active.length < 2)
      throw new Error("Too few frames to measure the first gust");
    const last = active.at(-1);
    const peak = (key) => Math.max(...active.map((f) => f[key]));
    return {
      width,
      count,
      pixels,
      gpu,
      firstSubmitMs: Math.round(first.time - start),
      firstCalls: first.calls,
      samples: active.length,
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
    for (const count of [0, 12])
      console.log(JSON.stringify(await measure(browser, width, count)));
  }
} finally {
  await browser.close();
}
