import { join } from "node:path";

import { defineConfig, devices } from "@playwright/test";

const port = 4175;
const gameApp = join(__dirname, "../../apps/game-app");
const exportTimeoutMilliseconds = 180000;

export default defineConfig({
  testDir: "./specs/catalogue",
  fullyParallel: true,
  forbidOnly: true,
  snapshotPathTemplate: "{testDir}/reference/{arg}{ext}",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 393, height: 1000 },
  },
  webServer: {
    command: `cd ${gameApp} && bun run expo export --platform=web --output-dir=dist-catalogue && cd - && bun run serve --single --listen ${port} ${gameApp}/dist-catalogue`,
    env: { CATALOGUE: "true" },
    port,
    timeout: exportTimeoutMilliseconds,
  },
});
