import { expect, test } from "@playwright/test";
import {
  ChallengeResultFooterSelectorsEnum,
  DailyScreenSelectorsEnum,
  DifficultyComplexityOptionSelectorsEnum,
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getVisibleByTestId } from "../src/browser/util/get-visible-by-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { completeWinningSharedChallenge } from "../src/share/util/complete-winning-shared-challenge.util.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

import type { Page } from "@playwright/test";

const boardTimeoutMilliseconds = 15_000;

const expectPlayScreen = async (page: Page, hasRunningGame: boolean): Promise<void> => {
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
  await expect(page).toHaveURL("/play");
  await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible({
    visible: hasRunningGame,
  });
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toHaveCount(0);
};

const expectBoard = async (page: Page): Promise<void> => {
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: boardTimeoutMilliseconds,
  });
  await expect(page).toHaveURL("/game");
};

test.beforeEach(({ page }) => page.goto("about:blank"));

test("Back on the board shows the play screen and Forward opens the board again", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);
  await expectBoard(page);

  await page.goBack();
  await expectPlayScreen(page, true);

  await page.goForward();
  await expectBoard(page);
});

test("Back shows the play screen after Continue and after a reload of the board", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);
  await launchHome(page);
  await page.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
  await expectBoard(page);

  await page.reload();
  await expectBoard(page);
  await page.goBack();
  await expectPlayScreen(page, true);
});

test("Back keeps the difficulty the player chose after a difficulty link", async ({ page }) => {
  const startButton = getVisibleByTestId(page, HomeScreenSelectorsEnum.StartButton);

  await page.goto("/play?difficulty=Hard");
  await expect(startButton).toContainText("Hard");
  await getVisibleByTestId(page, `${DifficultyComplexityOptionSelectorsEnum.Option}.Easy`).click();
  await expect(startButton).toContainText("Easy");
  await startButton.click();
  await expectBoard(page);

  await page.goBack();
  await expectPlayScreen(page, true);
  await expect(startButton).toContainText("Easy");
});

test("Back returns to the daily screen and Escape still goes to the play screen", async ({
  page,
}) => {
  await page.goto("/daily");
  await page.getByTestId(DailyScreenSelectorsEnum.ActionButton).click();
  await expectBoard(page);

  await page.goBack();
  await expect(page.getByTestId(DailyScreenSelectorsEnum.Root)).toBeVisible();
  await expect(page).toHaveURL("/daily");

  await page.getByTestId(DailyScreenSelectorsEnum.ActionButton).click();
  await expectBoard(page);
  await page.keyboard.press("Escape");
  await expectPlayScreen(page, true);
});

test("Back shows the play screen, not a shared puzzle that was cancelled", async ({ page }) => {
  await launchHome(page);
  await startNewGame(page);
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.CancelButton).click();
  await page.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
  await expectBoard(page);

  await page.goBack();
  await expectPlayScreen(page, true);
});

test("a direct visit to the board opens the running game", async ({ page }) => {
  await launchHome(page);
  await startNewGame(page);
  await page.goto("about:blank");
  await page.goto("/game");
  await expectBoard(page);

  await page.keyboard.press("Escape");
  await expectPlayScreen(page, true);
});

test("Back and Forward on a result show the play screen, never the finished board", async ({
  page,
}) => {
  await completeWinningSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await page.goBack();
  await expectPlayScreen(page, false);

  await page.goForward();
  await expectPlayScreen(page, false);
});

test("Home on a result shows the play screen", async ({ page }) => {
  await completeWinningSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
  await expectPlayScreen(page, false);
});
