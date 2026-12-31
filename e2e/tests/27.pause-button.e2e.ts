import { setTimeout as sleep } from "node:timers/promises";

import { expect } from "e2e";

import * as core from "../support/suuudokuuu/core.ts";
import * as game from "../support/suuudokuuu/game.ts";
import { test } from "../support/suuudokuuu/test.ts";

const PAUSE = 4_000;

test("27 pause button", async ({ suuudokuuu }) => {
  const { ctx } = suuudokuuu;
  await ctx.device.setOrientation("portrait");
  await suuudokuuu.start();

  await core.phase("start a game", async () => {
    await game.startNewGame(ctx);
    await game.assertTimerAdvances(ctx);
  });

  await core.phase("pause and resume", async () => {
    const pausedAt = Date.now();
    const before = await core.seconds(ctx, "GameScreenSelectors.Time");
    await core.tapId(ctx, "GameScreenSelectors.PauseButton");
    await core.expectId(ctx, "PauseScreenSelectors.Root");
    await core.expectNoId(ctx, "GameScreenSelectors.Root");
    await sleep(PAUSE);
    await core.tapId(ctx, "PauseScreenSelectors.ResumeButton");
    await core.expectId(ctx, "GameScreenSelectors.Root");
    const resumed = await core.seconds(ctx, "GameScreenSelectors.Time");
    expect((Date.now() - pausedAt) / 1000 - (resumed - before)).toBeGreaterThanOrEqual(3);
    await game.assertTimerAdvances(ctx);
  });

  await core.phase("home keeps the run", async () => {
    const left = await core.seconds(ctx, "GameScreenSelectors.Time");
    await core.tapId(ctx, "GameScreenSelectors.PauseButton");
    await core.expectId(ctx, "PauseScreenSelectors.Root");
    await core.goBack(ctx, "PauseScreenSelectors.HomeButton");
    await core.expectId(ctx, "HomeScreenSelectors.Root");
    await core.tapId(ctx, "HomeScreenSelectors.ResumeButton");
    await core.expectId(ctx, "GameScreenSelectors.Root", core.WAIT_SLOW);
    expect(await core.seconds(ctx, "GameScreenSelectors.Time")).toBeGreaterThanOrEqual(left);
  });

  await core.phase("leaving the game stops the clock", async () => {
    const leftAt = Date.now();
    const before = await core.seconds(ctx, "GameScreenSelectors.Time");
    await core.goBack(ctx, "GameScreenSelectors.QuitButton");
    await core.expectId(ctx, "HomeScreenSelectors.Root");
    await sleep(PAUSE);
    await core.tapId(ctx, "HomeScreenSelectors.ResumeButton");
    await core.expectId(ctx, "GameScreenSelectors.Root", core.WAIT_SLOW);
    const resumed = await core.seconds(ctx, "GameScreenSelectors.Time");
    expect((Date.now() - leftAt) / 1000 - (resumed - before)).toBeGreaterThanOrEqual(3);
  });
});
