import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";

import { test as base } from "@e2e-dev/mobile";
import { exec, mustExec } from "@mobile-ci/e2e-simlock/exec";

import {
  DefaultSeedDifficulty,
  localeIdentifierFor,
} from "../../../tests/app-tests/scripts/screenshot-scenes.ts";

import { BUNDLE_IDS, DATABASES, Suuudokuuu } from "./core.ts";
import { fail, plan } from "./plan.ts";
import { SCENES, SETTLE_MS } from "./scenes.ts";

import type { Cell } from "./plan.ts";
import type { Scene } from "./scenes.ts";

const IOS_STATUS_BAR = [
  "status_bar",
  "override",
  "--time",
  "9:41",
  "--dataNetwork",
  "wifi",
  "--wifiMode",
  "active",
  "--wifiBars",
  "3",
  "--cellularMode",
  "active",
  "--cellularBars",
  "4",
  "--batteryState",
  "discharging",
  "--batteryLevel",
  "100",
];
const ANDROID_STATUS_BAR = [
  "settings put global sysui_demo_allowed 1",
  "am broadcast -a com.android.systemui.demo -e command enter",
  "am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0941",
  "am broadcast -a com.android.systemui.demo -e command battery -e level 100 -e plugged false",
  "am broadcast -a com.android.systemui.demo -e command network -e wifi show -e level 4 -e fully true",
  "am broadcast -a com.android.systemui.demo -e command network -e mobile hide",
  "am broadcast -a com.android.systemui.demo -e command notifications -e visible false",
].join(" && ");

const ANDROID_PHONE_DISPLAY = "wm size 1080x2340 && wm density 440";
const ANDROID_TABLET_DISPLAYS: Record<string, string> = {
  "7": "wm size 1200x1920 && wm density 320",
  "10": "wm size 1600x2560 && wm density 320",
};

function sceneDatabase(cell: Cell, seed: Scene["seed"]): Buffer {
  const directory = mkdtempSync(join(tmpdir(), "suuudokuuu-scene-"));
  const path = join(directory, "suuudokuuu.db");
  try {
    copyFileSync(
      new URL(
        `${seed?.sceneState === undefined ? "screenshot" : `screenshot-${seed.sceneState}`}.db`,
        DATABASES,
      ),
      path,
    );
    const database = new DatabaseSync(path);
    database
      .prepare(
        "UPDATE settings SET language = ?, is_dark_color_schema = ?, last_game_difficulty = ?, theme = coalesce(?, theme)",
      )
      .run(
        cell.locale,
        Number(cell.appearance === "dark"),
        seed?.difficulty ?? DefaultSeedDifficulty,
        seed?.theme ?? null,
      );
    database.close();

    return readFileSync(path);
  } finally {
    rmSync(directory, { force: true, recursive: true });
  }
}

const prepared = new Set<string>();

class Media extends Suuudokuuu {
  async capture(cell: Cell): Promise<void> {
    const scene = SCENES[cell.test];
    if (scene === undefined) {
      fail(`no scene for ${cell.test}`);
    }
    const lease = await this.lease();
    if (!prepared.has(lease)) {
      await this.start();
      await this.prepareDisplay(lease);
      prepared.add(lease);
    }
    await this.setLocale(lease, cell.locale);
    await (this.ctx.device.unstable_raw.platform === "ios"
      ? mustExec(this.api, lease, ["ui", "appearance", cell.appearance])
      : mustExec(this.api, lease, [
          "shell",
          `cmd uimode night ${cell.appearance === "dark" ? "yes" : "no"}`,
        ]));
    await this.start(sceneDatabase(cell, scene.seed));
    await this.setStatusBar(lease);
    if (process.env.SCREENSHOT_DEVICE?.startsWith("iPad") === true) {
      await this.ctx.device.unstable_raw.client.command.orientation({
        orientation: "landscape-left",
      });
    }
    await scene.run(this, cell);
    await sleep(SETTLE_MS);
    await this.screenshot(cell.path);
  }

  async screenshot(path: string): Promise<void> {
    mkdirSync(dirname(path), { recursive: true });
    const shot = await this.ctx.device.unstable_raw.client.capture.screenshot({ path });
    if (shot.path !== path) {
      copyFileSync(shot.path, path);
    }
    console.log(`[capture] ${path} ${shot.width ?? "?"}x${shot.height ?? "?"}`);
  }

  private async prepareDisplay(lease: string): Promise<void> {
    if (this.ctx.device.unstable_raw.platform === "android") {
      const tablet = process.env.SCREENSHOT_TABLET;
      const display =
        tablet === undefined ? ANDROID_PHONE_DISPLAY : ANDROID_TABLET_DISPLAYS[tablet];
      await mustExec(this.api, lease, ["shell", display ?? fail(`no ${tablet}-inch tablet`)]);
    }
  }

  private async setStatusBar(lease: string): Promise<void> {
    if (process.env.SCREENSHOT_STATUS_BAR === "real") {
      return;
    }
    await (this.ctx.device.unstable_raw.platform === "android"
      ? mustExec(this.api, lease, ["shell", ANDROID_STATUS_BAR])
      : mustExec(this.api, lease, IOS_STATUS_BAR));
  }

  private async setLocale(lease: string, locale: string): Promise<void> {
    const appId = process.env.E2E_APP_ID ?? BUNDLE_IDS.android;
    if (this.ctx.device.unstable_raw.platform === "android") {
      await exec(this.api, lease, [
        "shell",
        `cmd locale set-app-locales ${appId} --locales ${locale}`,
      ]);

      return;
    }
    await mustExec(this.api, lease, [
      "spawn",
      "defaults",
      "write",
      ".GlobalPreferences",
      "AppleLanguages",
      "-array",
      locale,
    ]);
    await mustExec(this.api, lease, [
      "spawn",
      "defaults",
      "write",
      ".GlobalPreferences",
      "AppleLocale",
      "-string",
      localeIdentifierFor(locale),
    ]);
  }
}

const test = base.extend<{ media: Media }>({
  media: async ({ screen, app, device }, provide) => {
    await provide(new Media({ screen, app, device }));
  },
});

const SHARDS = 4;

export function captureShard(shard: number): void {
  plan(Object.keys(SCENES)).forEach((cell, index) => {
    if (index % SHARDS === shard) {
      test(`${cell.test} ${cell.locale} ${cell.appearance}`, async ({ media }) => {
        await media.capture(cell);
      });
    }
  });
}
