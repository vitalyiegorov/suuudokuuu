import { mediaTarget, runOptions } from "./support/suuudokuuu/target.ts";

import type { E2EConfig } from "e2e";

export default {
  ...runOptions,
  tests: "media/**/*.e2e.ts",
  targets: [
    mediaTarget("ios", process.env.SCREENSHOT_DEVICE ?? "iPhone 17 Pro Max", {
      osVersion: "26.2",
      deviceMode: "full",
      iosScreenshotBackend: "runner",
    }),
    mediaTarget("android", process.env.SCREENSHOT_DEVICE ?? "Pixel 6", {
      osVersion: "35",
      imageTag: "google_apis",
    }),
  ],
  video: "off",
} satisfies E2EConfig;
