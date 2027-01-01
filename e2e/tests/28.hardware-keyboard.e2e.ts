import * as core from "../support/suuudokuuu/core.ts";
import * as game from "../support/suuudokuuu/game.ts";
import { test } from "../support/suuudokuuu/test.ts";

const PLACED = /^Row 1, column 4, 5$/iu;
const MARKED = /^Row 1, column 5, .+, blue circle$/iu;

test("28 hardware keyboard", { platforms: ["android"] }, async ({ suuudokuuu }) => {
  const { ctx } = suuudokuuu;
  await suuudokuuu.start();

  await core.phase("place, undo and redo", async () => {
    await game.openSharedHandoff(
      ctx,
      "suuudokuuu://shared/_MAPkUf6Fze86dvjf01NSzI894_I-hYooTW031nXI0CXNxABA",
    );
    await core.tapId(ctx, "CellSelectors.Cell.0-2");
    await suuudokuuu.pressAndroidKeys("DPAD_RIGHT");
    await suuudokuuu.pressAndroidKeys("5");
    await core.expectIdText(ctx, "CellSelectors.Cell.0-3", PLACED);
    await suuudokuuu.pressAndroidKeys("CTRL_LEFT", "Z");
    await core.expectNoIdText(ctx, "CellSelectors.Cell.0-3", PLACED);
    await suuudokuuu.pressAndroidKeys("CTRL_LEFT", "SHIFT_LEFT", "Z");
    await core.expectIdText(ctx, "CellSelectors.Cell.0-3", PLACED);
  });

  await core.phase("color marks after Tab moved the focus", async () => {
    await suuudokuuu.pressAndroidKeys("TAB");
    await suuudokuuu.pressAndroidKeys("TAB");
    await suuudokuuu.pressAndroidKeys("DPAD_RIGHT");
    await suuudokuuu.pressAndroidKeys("C");
    await suuudokuuu.pressAndroidKeys("SPACE");
    await core.expectIdText(ctx, "CellSelectors.Cell.0-4", MARKED);
    await core.expectId(ctx, "GameMarkPadSelectors.Root");
    await suuudokuuu.pressAndroidKeys("ESCAPE");
    await core.expectNoId(ctx, "GameMarkPadSelectors.Root");
  });

  await core.phase("hint and pause", async () => {
    await suuudokuuu.pressAndroidKeys("H");
    await core.expectId(ctx, "HintPanelSelectors.Root", core.WAIT_SLOW);
    await suuudokuuu.pressAndroidKeys("ESCAPE");
    await core.expectNoId(ctx, "HintPanelSelectors.Root");
    await suuudokuuu.pressAndroidKeys("P");
    await core.expectId(ctx, "PauseScreenSelectors.Root");
  });
});
