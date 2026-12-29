import { expect, test } from "@playwright/test";
import {
  ChallengeRaceBadgeSelectorsEnum,
  GameScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

const gameScreenTimeoutMilliseconds = 15000;
const pillGoneTimeoutMilliseconds = 10000;

test("shows the technique pill for a moment after a correct move in a normal run", async ({
  page,
}) => {
  await launchHome(page);
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();

  const gameScreen = page.getByTestId(GameScreenSelectorsEnum.Root);
  await expect(gameScreen).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
  await expect(gameScreen.getByTestId(ChallengeRaceBadgeSelectorsEnum.Root)).toHaveCount(0);

  await page.getByTestId(getCellTestId(0, 1)).click();
  await page.getByTestId(getValueButtonTestId(1)).click();

  await expect(gameScreen.getByTestId(ChallengeRaceBadgeSelectorsEnum.Root)).toBeVisible();
  await expect(gameScreen.getByTestId(ChallengeRaceBadgeSelectorsEnum.Root)).toHaveCount(0, {
    timeout: pillGoneTimeoutMilliseconds,
  });
});
