import { setTimeout as sleep } from "node:timers/promises";

import { byId } from "@mobile-ci/e2e-simlock/steps";
import { expect } from "e2e";

import { AllScenes } from "../../../tests/app-tests/scripts/screenshot-scenes.ts";

import {
  backgroundFor,
  byText,
  expectId,
  openLink,
  scrollDown,
  tapId,
  WAIT_LAUNCH,
  WAIT_SLOW,
} from "./core.ts";
import { acceptSharedChallenge, openSharedChallenge, startNewGame } from "./game.ts";
import { fail } from "./plan.ts";
import { recordPreview } from "./preview.ts";

import type { Ctx, Suuudokuuu } from "./core.ts";
import type { Cell } from "./plan.ts";

export const SETTLE_MS = 6_000;

const BACKGROUNDED_MS = 3_000;
const HERO_HINT_PAGE = 3;
const HELL_HINT_PAGE = 8;
const REPLAY_MOVE = 22;
const INFINITY_MOVE = 16;
const BELOW_HEADER = { android: 0.15, ios: 0.19 };
const WIN_CHALLENGE =
  "suuudokuuu://shared/_KGP________9____qXF6FFdMjBWGhJIN-CMqSm5omCUw0KFUm6-t2HxLUAuYMCP-";

export interface Scene {
  readonly seed?: {
    readonly sceneState?: string | undefined;
    readonly difficulty?: string | undefined;
    readonly theme?: string | undefined;
  };
  readonly run: (app: Suuudokuuu, cell: Cell) => Promise<void>;
}

const deepLinkScene = (
  name: string,
  readyId: string,
  prepare?: (ctx: Ctx) => Promise<void>,
): Scene => {
  const scene = AllScenes.find((candidate) => candidate.name === name);
  if (scene?.deepLink === undefined) {
    throw new Error(`${name} is not a deep-link scene`);
  }
  const link = scene.deepLink;

  return {
    seed: {
      sceneState: scene.sceneState,
      difficulty: scene.seedDifficulty,
      theme: scene.seedTheme,
    },
    run: async ({ ctx }) => {
      await openLink(ctx, link);
      await expectId(ctx, readyId, WAIT_SLOW);
      await prepare?.(ctx);
    },
  };
};

const openHint =
  (shownPage: number) =>
  async (ctx: Ctx): Promise<void> => {
    await tapId(ctx, "HintButtonSelectors.Root");
    for (let page = 1; page < shownPage; page += 1) {
      await tapId(ctx, "HintPanelSelectors.NextButton");
    }
  };

const tapCell =
  (cell: string) =>
  (ctx: Ctx): Promise<void> =>
    tapId(ctx, `CellSelectors.Cell.${cell}`);

const replayTo =
  (shownMove: number) =>
  async (ctx: Ctx): Promise<void> => {
    for (let move = 0; move < shownMove; move += 1) {
      await tapId(ctx, "ReplayControlsSelectors.NextButton");
    }
  };

async function dragBelowHeader(ctx: Ctx, rootId: string, testId: string): Promise<void> {
  const root = await byId(ctx.screen, rootId).boundingBox();
  const box = await byId(ctx.screen, testId).boundingBox();
  if (root === null || box === null) {
    fail(`${testId} has no bounds`);
  }
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const distance = box.y - root.y - root.height * BELOW_HEADER[ctx.device.unstable_raw.platform];
  await ctx.screen.swipe({ from, to: { x: from.x, y: from.y - distance }, duration: 1_500 });
}

export const SCENES: Record<string, Scene> = {
  "hero-board": deepLinkScene("hero-board", "GameScreenSelectors.Root", openHint(HERO_HINT_PAGE)),
  hell: deepLinkScene("hell", "GameScreenSelectors.Root", openHint(HELL_HINT_PAGE)),
  board: deepLinkScene("board", "GameScreenSelectors.Root", tapCell("6-1")),
  themes: deepLinkScene("themes", "themes-screen"),
  editor: deepLinkScene("editor", "theme-editor-screen"),
  rival: deepLinkScene("rival", "ChallengeAcceptScreenSelectors.Root"),
  replay: deepLinkScene("replay", "ReplayControlsSelectors.Root", replayTo(REPLAY_MOVE)),
  settings: deepLinkScene("settings", "SettingsScreenSelectors.Root"),
  home: deepLinkScene("home", "HomeScreenSelectors.Root"),
  stats: deepLinkScene("stats", "HistoryScreenSelectors.Root", async (ctx) => {
    await scrollDown(ctx);
    await sleep(SETTLE_MS);
    await dragBelowHeader(
      ctx,
      "HistoryScreenSelectors.Root",
      "HistorySolverProfileSelectors.HardestSolve",
    );
  }),
  scoring: deepLinkScene("scoring", "ScoringScreenSelectors.Root"),
  history: deepLinkScene("history", "HistoryGamesScreenSelectors.Root"),
  "challenge-live": deepLinkScene("challenge-live", "GameScreenSelectors.Root", tapCell("4-4")),
  infinity: deepLinkScene("infinity", "ReplayControlsSelectors.Root", replayTo(INFINITY_MOVE)),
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
    run: async (app) => {
      const { ctx } = app;
      await openLink(ctx, "suuudokuuu://import");
      await expectId(ctx, "ImportScreenSelectors.PhotosButton", WAIT_SLOW);
      await app.importPhoto(new URL("import-photo.jpg", import.meta.url));
      await expect(byId(ctx.screen, "ImportScreenSelectors.PlayButton")).toBeEnabled({
        timeout: WAIT_LAUNCH,
      });
      await expectId(ctx, "ImportScreenSelectors.Guidance");
    },
  },
  "app-preview": {
    seed: { sceneState: "preview", difficulty: "Medium" },
    run: async (app, cell) => {
      const { ctx } = app;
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
