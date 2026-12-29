import { expect, test } from "@playwright/test";
import {
  ChallengeAcceptScreenSelectorsEnum,
  ChallengeResultFooterSelectorsEnum,
  ChallengeResultScreenSelectorsEnum,
  CompletedGameItemSelectorsEnum,
  CompletedGameTechniqueSummarySelectorsEnum,
  GameScreenSelectorsEnum,
  HistoryDifficultySelectorsEnum,
  HistoryGamesScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  ReplayControlsSelectorsEnum,
  ReplayScrubberSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { pushStackRoute } from "../src/browser/util/push-stack-route.util.ts";
import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { acceptSharedChallenge } from "../src/share/util/accept-shared-challenge.util.ts";

test("records a challenge accepted over a live game once, with its techniques and a working replay", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);
  await pushStackRoute(page.getByTestId(GameScreenSelectorsEnum.Root), "shared/[url]", {
    url: SharedLinksConstant.winningChallenge,
  });
  await expect(page.getByTestId(ChallengeAcceptScreenSelectorsEnum.Root)).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await acceptSharedChallenge(page);

  await page.getByTestId(getCellTestId(6, 0)).click();
  await page.getByTestId(getValueButtonTestId(2)).click();
  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible();

  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).scrollIntoViewIfNeeded();
  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();

  await page.getByText("Stats").click();
  await page.getByTestId(`${HistoryDifficultySelectorsEnum.Card}.Newbie`).click();
  await expect(page.getByTestId(HistoryGamesScreenSelectorsEnum.Root)).toBeVisible();
  await expect(page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton)).toHaveCount(1);
  await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.Root)).toBeVisible();

  await page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton).click();
  await expect(page.getByTestId(ReplayControlsSelectorsEnum.Root)).toBeVisible();
  await page.getByTestId(ReplayControlsSelectorsEnum.NextButton).click();
  await expect(page.getByTestId(ReplayScrubberSelectorsEnum.Root)).toHaveAttribute(
    "aria-valuemax",
    "1",
  );
  await expect(page.getByTestId(ReplayScrubberSelectorsEnum.Root)).toHaveAttribute(
    "aria-valuenow",
    "1",
  );
});
