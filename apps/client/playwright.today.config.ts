import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testDir: "./today-browser",
  timeout: 60000,
  expect: { timeout: 10000 },
  outputDir: "test-results/today",
  reporter: "list",
  use: { ...base.use, baseURL: "http://127.0.0.1:3007" },
  webServer: {
    command: "pnpm exec next dev --hostname 127.0.0.1 --port 3007",
    url: "http://127.0.0.1:3007/login",
    env: {
      API_URL: "http://127.0.0.1:3102",
      SESSION_SECRET: "today-browser-e2e-session-secret-123",
    },
    timeout: 120000,
  },
});
