import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";

import { test as base } from "@e2e-dev/mobile";
import { exec, mustExec } from "@mobile-ci/e2e-simlock/exec";
import { byId } from "@mobile-ci/e2e-simlock/steps";
import { expect } from "e2e";

import {
  AllScenes,
  DefaultSeedDifficulty,
  localeIdentifierFor,
} from "../../../tests/app-tests/scripts/screenshot-scenes.ts";

import {
  BUNDLE_IDS,
  backgroundFor,
  DATABASES,
  byText,
  expectId,
  openLink,
  scrollDown,
  scrollToId,
  Suuudokuuu,
  tapId,
  WAIT_LAUNCH,
  WAIT_SLOW,
} from "./core.ts";
import { acceptSharedChallenge, openSharedChallenge, startNewGame } from "./game.ts";
import { fail, plan } from "./plan.ts";
import { recordPreview } from "./preview.ts";

import type { Cell } from "./plan.ts";

const SETTLE_MS = 6_000;

const BACKGROUNDED_MS = 3_000;
const WIN_CHALLENGE =
  "suuudokuuu://shared/_KGP________9____qXF6FFdMjBWGhJIN-CMqSm5omCUw0KFUm6-t2HxLUAuYMCP-";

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

interface Scene {
  readonly seed?: {
    readonly sceneState?: string | undefined;
    readonly difficulty?: string | undefined;
  };
  readonly run: (media: Media, cell: Cell) => Promise<void>;
}

const deepLinkScene = (name: string, readyId: string): Scene => {
  const scene = AllScenes.find((candidate) => candidate.name === name);
  if (scene?.deepLink === undefined) {
    throw new Error(`${name} is not a deep-link scene`);
  }
  const link = scene.deepLink;

  return {
    seed: { sceneState: scene.sceneState, difficulty: scene.seedDifficulty },
    run: async ({ ctx }) => {
      await openLink(ctx, link);
      await expectId(ctx, readyId, WAIT_SLOW);
    },
  };
};

const HELL = deepLinkScene("hell", "HomeScreenSelectors.Root");

const SCENES: Record<string, Scene> = {
  "hero-board": deepLinkScene("hero-board", "GameScreenSelectors.Root"),
  hell: {
    ...HELL,
    run: async (media, cell) => {
      await HELL.run(media, cell);
      if (media.ctx.device.unstable_raw.platform === "android") {
        await scrollToId(media.ctx, "HomeScreenSelectors.StartButton");
        await scrollDown(media.ctx);
      }
    },
  },
  themes: deepLinkScene("themes", "themes-screen"),
  editor: deepLinkScene("editor", "theme-editor-screen"),
  rival: deepLinkScene("rival", "ChallengeAcceptScreenSelectors.Root"),
  replay: deepLinkScene("replay", "ReplayControlsSelectors.Root"),
  settings: deepLinkScene("settings", "SettingsScreenSelectors.Root"),
  home: deepLinkScene("home", "HomeScreenSelectors.Root"),
  stats: deepLinkScene("stats", "HistoryScreenSelectors.Root"),
  scoring: deepLinkScene("scoring", "ScoringScreenSelectors.Root"),
  history: deepLinkScene("history", "HistoryGamesScreenSelectors.Root"),
  "challenge-live": deepLinkScene("challenge-live", "GameScreenSelectors.Root"),
  infinity: deepLinkScene("infinity", "GameScreenSelectors.Root"),
  win: {
    run: async ({ ctx }) => {
      await openSharedChallenge(ctx, WIN_CHALLENGE);
      await acceptSharedChallenge(ctx);
      await tapId(ctx, "CellSelectors.Cell.6-0");
      await tapId(ctx, "AvailableValueItemSelectors.Button.2");
      await expectId(ctx, "ChallengeResultScreenSelectors.OutcomeValue", WAIT_SLOW);
    },
  },
  pause: {
    run: async ({ ctx }) => {
      await startNewGame(ctx);
      await backgroundFor(ctx, BACKGROUNDED_MS);
      await expectId(ctx, "PauseScreenSelectors.TimeValue");
    },
  },
  import: {
    run: async (media) => {
      const { ctx } = media;
      await openLink(ctx, "suuudokuuu://import");
      await expectId(ctx, "ImportScreenSelectors.PhotosButton", WAIT_SLOW);
      if (!(await media.importPhoto(new URL("import-photo.jpg", import.meta.url)))) {
        throw new Error("the import scene needs a photo in the device library");
      }
      await expect(byId(ctx.screen, "ImportScreenSelectors.PlayButton")).toBeEnabled({
        timeout: WAIT_LAUNCH,
      });
      await expectId(ctx, "ImportScreenSelectors.Guidance");
    },
  },
  "app-preview": {
    seed: { sceneState: "preview", difficulty: "Medium" },
    run: async (media, cell) => {
      const { ctx } = media;
      await openLink(ctx, "suuudokuuu://game");
      const resume = byText(ctx.screen, "Continue");
      if (await resume.isVisible()) {
        await resume.tap();
      }
      await expectId(ctx, "AvailableValueItemSelectors.Button.1");
      await recordPreview(ctx, cell.path);
    },
  },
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
        "UPDATE settings SET language = ?, is_dark_color_schema = ?, last_game_difficulty = ?",
      )
      .run(
        cell.locale,
        Number(cell.appearance === "dark"),
        seed?.difficulty ?? DefaultSeedDifficulty,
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
