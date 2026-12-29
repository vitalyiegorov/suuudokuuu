import { expect, test } from "@playwright/test";
import {
  ChallengeResultFooterSelectorsEnum,
  ChallengeResultScreenSelectorsEnum,
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { installDatabaseHold } from "../src/browser/util/install-database-hold.util.ts";
import { rewriteDatabaseMessages } from "../src/browser/util/rewrite-database-messages.util.ts";
import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { acceptSharedChallenge } from "../src/share/util/accept-shared-challenge.util.ts";
import { completeWinningSharedChallenge } from "../src/share/util/complete-winning-shared-challenge.util.ts";
import { openSharedChallenge } from "../src/share/util/open-shared-challenge.util.ts";

const rivalTimeUpperBoundMilliseconds = 86_400_000;

test("wins a shared challenge and returns home from the result screen", async ({ page }) => {
  await launchHome(page);
  await completeWinningSharedChallenge(page, SharedLinksConstant.winningChallenge);

  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.YourTimeValue)).toBeVisible();
  await expect(
    page.getByTestId(ChallengeResultScreenSelectorsEnum.OpponentTimeValue),
  ).toBeVisible();
  await expect(page.getByText(/You beat your rival/u)).toBeVisible();
  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.MarginValue)).toBeVisible();

  await page
    .getByTestId(ChallengeResultScreenSelectorsEnum.UkraineSupportCta)
    .scrollIntoViewIfNeeded();
  await expect(
    page.getByTestId(ChallengeResultScreenSelectorsEnum.UkraineSupportCta),
  ).toBeVisible();

  await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
});

test("loses a shared challenge when the last digit lands after the rival's time", async ({
  page,
}) => {
  await page.clock.install();
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await acceptSharedChallenge(page);
  await page.getByTestId(getCellTestId(6, 0)).click();
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 1000);
  await page.clock.setSystemTime(now + rivalTimeUpperBoundMilliseconds);
  await page.getByTestId(getValueButtonTestId(2)).click();
  await page.clock.resume();

  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible();
  await expect(page.getByText(/You beat your rival/u)).toBeHidden();
});

test("shows the rival rating inline on a rated challenge win", async ({ page }) => {
  await launchHome(page);
  await completeWinningSharedChallenge(page, SharedLinksConstant.ratedWinningChallenge);

  const resultScreen = page.getByTestId(ChallengeResultScreenSelectorsEnum.Root);
  await expect(
    resultScreen.getByTestId(ChallengeResultScreenSelectorsEnum.OutcomeValue),
  ).toHaveText(/· SE \d+\.\d\+?/u);
});

test("keeps the solved board on screen, without taps, until the win is saved", async ({ page }) => {
  const database = await installDatabaseHold(page);
  const questions: string[] = [];
  page.on("dialog", (dialog) => {
    questions.push(dialog.message());

    return dialog.dismiss();
  });
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await acceptSharedChallenge(page);
  const lastCell = page.getByTestId(getCellTestId(6, 0));
  const quitBounds = await page.getByTestId(GameScreenSelectorsEnum.QuitButton).boundingBox();
  await lastCell.click();
  await database.hold();
  await page.getByTestId(getValueButtonTestId(2)).click();

  await expect(lastCell).toHaveAccessibleName("Row 7, column 1, 2");
  await page.mouse.click((quitBounds?.x ?? 0) + 10, (quitBounds?.y ?? 0) + 10);
  await page.keyboard.press("Escape");
  await page.getByTestId(GameScreenSelectorsEnum.QuitButton).press("Enter");
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toHaveCount(0);
  expect(questions).toEqual([]);

  await database.release();
  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible();
});

test("keeps a solved game that could not be saved and finishes it later", async ({
  context,
  page,
}) => {
  const messages: string[] = [];
  page.on("dialog", (dialog) => {
    messages.push(dialog.message());

    return dialog.accept();
  });
  await rewriteDatabaseMessages(page, "^(INSERT OR REPLACE INTO )player_stats", "$1missing_table");
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await acceptSharedChallenge(page);
  await page.getByTestId(getCellTestId(6, 0)).click();
  await page.getByTestId(getValueButtonTestId(2)).click();

  await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
  expect(messages).toEqual(["Puzzle solved.\nYour change could not be saved. Please try again."]);
  await page.close();

  const nextPage = await context.newPage();
  await launchHome(nextPage);
  await nextPage.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
  await expect(nextPage.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible();
});

test("asks for the last digit again when that move could not be saved", async ({ page }) => {
  const failingSave = await rewriteDatabaseMessages(
    page,
    "^(INSERT OR REPLACE INTO )current_run",
    "$1missing_table",
  );
  page.on("dialog", (dialog) => void dialog.accept());
  await launchHome(page);
  await failingSave.pause();
  await openSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await acceptSharedChallenge(page);
  const lastCell = page.getByTestId(getCellTestId(6, 0));
  await lastCell.click();
  await failingSave.resume();
  await page.getByTestId(getValueButtonTestId(2)).click();

  const resumeButton = page.getByTestId(HomeScreenSelectorsEnum.ResumeButton);
  await expect(resumeButton).toBeVisible();
  await failingSave.pause();
  await resumeButton.click();
  await expect(lastCell).toHaveAccessibleName(/empty/u);
  await lastCell.click();
  await page.getByTestId(getValueButtonTestId(2)).click();
  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible();
});
