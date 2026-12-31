import { expect, test } from "@playwright/test";
import {
  ChallengeResultFooterSelectorsEnum,
  CompletedGameItemSelectorsEnum,
  CompletedGameTechniqueSummarySelectorsEnum,
  HeaderBackButtonSelectorsEnum,
  HistoryDifficultySelectorsEnum,
  HistoryGamesScreenSelectorsEnum,
  HistoryGamesSummaryBandSelectorsEnum,
  HistoryScreenSelectorsEnum,
  HistorySolverProfileSelectorsEnum,
  HistoryTechniquesSelectorsEnum,
  HomeScreenSelectorsEnum,
  ReplayControlsSelectorsEnum,
  ReplayHeaderSelectorsEnum,
  ReplayScrubberSelectorsEnum,
  ReplayShareActionSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getVisibleByTestId } from "../src/browser/util/get-visible-by-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { completeWinningSharedChallenge } from "../src/share/util/complete-winning-shared-challenge.util.ts";

const newbieDifficultyCardTestId = `${HistoryDifficultySelectorsEnum.Card}.Newbie`;
const emptyStatisticsTitle = "No stats yet";
const noRatingSuffixPattern = /^[^·]*$/u;

test("reviews and replays a completed game from statistics", async ({ page }) => {
  await launchHome(page);
  await completeWinningSharedChallenge(page, SharedLinksConstant.winningChallenge);

  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).scrollIntoViewIfNeeded();
  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();

  await page.getByText("Stats").click();
  const historyScreen = page.getByTestId(HistoryScreenSelectorsEnum.Root);
  await expect(historyScreen).toBeVisible();
  await expect(historyScreen.getByText("Newbie", { exact: true })).toBeVisible();

  await page.getByTestId(newbieDifficultyCardTestId).click();
  const historyGamesScreen = page.getByTestId(HistoryGamesScreenSelectorsEnum.Root);
  await expect(historyGamesScreen).toBeVisible();
  await expect(
    historyGamesScreen.getByTestId(HistoryGamesSummaryBandSelectorsEnum.Root),
  ).toBeVisible();
  await expect(page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton)).toBeVisible();
  await expect(historyGamesScreen.getByText("Score", { exact: true })).toBeVisible();
  await expect(historyGamesScreen.getByText("Time", { exact: true })).toBeVisible();
  await expect(historyGamesScreen.getByText("Mistakes", { exact: true })).toBeVisible();
  await expect(
    historyGamesScreen.getByTestId(CompletedGameItemSelectorsEnum.LevelValue),
  ).toHaveText(noRatingSuffixPattern);
  await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.Root)).toBeVisible();

  await page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton).click();
  await expect(page.getByTestId(ReplayControlsSelectorsEnum.Root)).toBeVisible();
  await expect(page.getByTestId(ReplayHeaderSelectorsEnum.Level)).toHaveText(noRatingSuffixPattern);

  await page.getByTestId(ReplayControlsSelectorsEnum.NextButton).click();
  await page.getByTestId(ReplayControlsSelectorsEnum.PreviousButton).click();

  const scrubber = page.getByTestId(ReplayScrubberSelectorsEnum.Root);
  await page.getByTestId(ReplayShareActionSelectorsEnum.Button).press("Tab");
  await expect(scrubber).toBeFocused();
  await expect(scrubber).toHaveRole("slider");
  await expect(scrubber).toHaveAccessibleName("Replay progress");
  await expect(scrubber).toHaveAttribute("aria-valuemin", "0");
  await expect(scrubber).toHaveAttribute("aria-valuemax", "1");
  await expect(scrubber).toHaveAttribute("aria-valuenow", "0");
  for (const [key, step] of [
    ["ArrowRight", "1"],
    ["ArrowLeft", "0"],
    ["End", "1"],
    ["Home", "0"],
  ] as const) {
    await page.keyboard.press(key);
    await expect(scrubber).toHaveAttribute("aria-valuenow", step);
    await expect(scrubber).toHaveAttribute("aria-valuetext", `Move ${step}/1`);
  }

  const scrubberBox = await scrubber.boundingBox();
  if (scrubberBox === null) {
    throw new Error("Replay scrubber has no bounding box");
  }

  await scrubber.click({ position: { x: scrubberBox.width - 1, y: scrubberBox.height / 2 } });
  await expect(scrubber).toHaveAttribute("aria-valuenow", "1");

  await page.mouse.move(
    scrubberBox.x + scrubberBox.width - 1,
    scrubberBox.y + scrubberBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(scrubberBox.x + 1, scrubberBox.y + scrubberBox.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(scrubber).toHaveAttribute("aria-valuenow", "0");

  await expect(page.getByTestId(ReplayShareActionSelectorsEnum.Button)).toBeVisible();

  await page.getByTestId(ReplayHeaderSelectorsEnum.BackButton).click();
  await expect(page.getByTestId(HistoryGamesScreenSelectorsEnum.Root)).toBeVisible();

  await getVisibleByTestId(page, HeaderBackButtonSelectorsEnum.Root).click();
  await expect(page.getByTestId(HistoryScreenSelectorsEnum.Root)).toBeVisible();

  await page.getByText("Play", { exact: true }).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
});

test("shows the hardest solve without a one-bar chart and the best-technique arsenal for a rated completed game", async ({
  page,
}) => {
  await launchHome(page);
  await completeWinningSharedChallenge(page, SharedLinksConstant.ratedWinningChallenge);

  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).scrollIntoViewIfNeeded();
  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();

  await page.getByText("Stats").click();
  const historyScreen = page.getByTestId(HistoryScreenSelectorsEnum.Root);
  await expect(historyScreen).toBeVisible();

  const solverProfile = historyScreen.getByTestId(HistorySolverProfileSelectorsEnum.Root);
  await expect(solverProfile).toBeVisible();
  await expect(solverProfile.getByText("Hardest solve", { exact: true })).toBeVisible();
  await expect(solverProfile.getByTestId(HistorySolverProfileSelectorsEnum.Spectrum)).toHaveCount(
    0,
  );

  const techniquesSection = historyScreen.getByTestId(HistoryTechniquesSelectorsEnum.Root);
  await expect(techniquesSection).toBeVisible();
  await expect(
    techniquesSection.getByTestId(HistoryTechniquesSelectorsEnum.BestTechnique),
  ).toContainText("Best technique");

  await page.getByTestId(newbieDifficultyCardTestId).click();
  const historyGamesScreen = page.getByTestId(HistoryGamesScreenSelectorsEnum.Root);
  await expect(historyGamesScreen).toBeVisible();
  await expect(
    historyGamesScreen.getByTestId(CompletedGameItemSelectorsEnum.LevelValue),
  ).not.toHaveText(noRatingSuffixPattern);
});

test("never shows the empty message to a player with finished games", async ({ page }) => {
  await launchHome(page);
  await completeWinningSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await page.addInitScript((emptyMessage) => {
    new MutationObserver(() => {
      if (document.body.innerText.includes(emptyMessage)) {
        document.documentElement.setAttribute("data-empty-message-seen", "");
      }
    }).observe(document, { childList: true, subtree: true });
  }, emptyStatisticsTitle);

  await page.goto("/history");
  await expect(page.getByTestId(newbieDifficultyCardTestId)).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-empty-message-seen");
});
