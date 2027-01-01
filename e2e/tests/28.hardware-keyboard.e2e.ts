import { mustExec } from "@mobile-ci/e2e-simlock/exec";

import * as core from "../support/suuudokuuu/core.ts";
import * as game from "../support/suuudokuuu/game.ts";
import { test } from "../support/suuudokuuu/test.ts";

const PLACED = /^Row 1, column 4, 5$/iu;
const MARKED = /^Row 1, column 5, .+, blue circle$/iu;

test("28 hardware keyboard", { platforms: ["android"] }, async ({ suuudokuuu }) => {
  const { ctx } = suuudokuuu;
  const press = async (...keys: readonly string[]) => {
    await mustExec(suuudokuuu.api, await suuudokuuu.lease(), [
      "shell",
      `input ${keys.length > 1 ? "keycombination" : "keyevent"} ${keys.map((key) => `KEYCODE_${key}`).join(" ")}`,
    ]);
  };

  await suuudokuuu.start();

  await core.phase("place, undo and redo", async () => {
    await game.openSharedHandoff(
      ctx,
      "suuudokuuu://shared/_MAPkUf6Fze86dvjf01NSzI894_I-hYooTW031nXI0CXNxABA",
    );
    await core.tapId(ctx, "CellSelectors.Cell.0-2");
    await press("DPAD_RIGHT");
    await press("5");
    await core.expectIdText(ctx, "CellSelectors.Cell.0-3", PLACED);
    await press("CTRL_LEFT", "Z");
    await core.expectNoIdText(ctx, "CellSelectors.Cell.0-3", PLACED);
    await press("CTRL_LEFT", "SHIFT_LEFT", "Z");
    await core.expectIdText(ctx, "CellSelectors.Cell.0-3", PLACED);
  });

  await core.phase("color marks after Tab moved the focus", async () => {
    await press("TAB");
    await press("TAB");
    await press("DPAD_RIGHT");
    await press("C");
    await press("SPACE");
    await core.expectIdText(ctx, "CellSelectors.Cell.0-4", MARKED);
    await core.expectId(ctx, "GameMarkPadSelectors.Root");
    await press("ESCAPE");
    await core.expectNoId(ctx, "GameMarkPadSelectors.Root");
  });

  await core.phase("hint and pause", async () => {
    await press("H");
    await core.expectId(ctx, "HintPanelSelectors.Root", core.WAIT_SLOW);
    await press("ESCAPE");
    await core.expectNoId(ctx, "HintPanelSelectors.Root");
    await press("P");
    await core.expectId(ctx, "PauseScreenSelectors.Root");
  });
});
