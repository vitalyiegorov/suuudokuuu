import * as core from "../support/suuudokuuu/core.ts";
import * as game from "../support/suuudokuuu/game.ts";
import { test } from "../support/suuudokuuu/test.ts";

const LAUNCHES = 5;

async function openBoardFromLink(ctx: core.Ctx): Promise<void> {
  await core.openLink(ctx, "suuudokuuu://game");
  await core.expectId(ctx, "GameScreenSelectors.Root", core.WAIT_SLOW);
  await core.expectNoId(ctx, "PauseScreenSelectors.Root");
}

test("26 game link", async ({ suuudokuuu }) => {
  const { ctx } = suuudokuuu;
  await suuudokuuu.start("screenshot-hero");

  await core.phase("link into an app that just launched", async () => {
    for (let launch = 0; launch < LAUNCHES; launch += 1) {
      await ctx.app.restart();
      await openBoardFromLink(ctx);
    }
    await game.assertTimerAdvances(ctx);
  });

  await core.phase("link starts the app", async () => {
    await suuudokuuu.terminate();
    await openBoardFromLink(ctx);
    await game.assertTimerAdvances(ctx);
  });

  await core.phase("link into an app in the background", async () => {
    await game.relaunchHome(ctx);
    await ctx.device.home();
    await openBoardFromLink(ctx);
    await game.assertTimerAdvances(ctx);
  });

  await core.phase("link while the board is open", async () => {
    await openBoardFromLink(ctx);
    await game.assertTimerAdvances(ctx);
  });

  await core.phase("background still pauses", async () => {
    await game.pauseCurrentGame(ctx);
    await core.expectNoId(ctx, "GameScreenSelectors.Root");
  });
});
