import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";

const baseURL = "http://127.0.0.1:3197";

export default defineConfig({
  testMatch: "manual-soap.spec.ts",
  timeout: 90000,
  outputDir: "../.next/playwright-results",
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: {
      args: process.env.PW_SINGLE_PROCESS === "1" ? ["--single-process", "--disable-gpu"] : [],
    },
    channel: process.env.PW_CHANNEL,
    serviceWorkers: "block",
  },
  webServer: {
    cwd: resolve(__dirname, ".."),
    command: "npm run dev -- --hostname 127.0.0.1 --port 3197",
    url: baseURL,
    env: {
      NEXT_TELEMETRY_DISABLED: "1",
      NEXT_FONT_GOOGLE_MOCKED_RESPONSES: resolve(__dirname, "offline-fonts.cjs"),
      WATCHPACK_POLLING: "true",
    },
  },
});
