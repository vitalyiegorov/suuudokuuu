import { expect, test } from "@playwright/test";
import {
  ChallengeRaceHudSelectorsEnum,
  ChallengeResultScreenSelectorsEnum,
  ChallengeTryAgainButtonSelectorsEnum,
  FieldCellMistakeOutlineSelectorsEnum,
  GameScreenSelectorsEnum,
  LoserScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { quitCurrentGame } from "../src/game/util/quit-current-game.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { acceptSharedChallenge } from "../src/share/util/accept-shared-challenge.util.ts";
import { openSharedChallenge } from "../src/share/util/open-shared-challenge.util.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

const wrongCellY = 0;
const wrongCellX = 4;
const wrongValue = 4;
const challengeResultTimeoutMilliseconds = 5000;
const gameScreenTimeoutMilliseconds = 15000;

test("loses a shared challenge after three mistakes and tries again", async ({ page }) => {
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.losingChallenge);
  await acceptSharedChallenge(page);

  await expect(page.getByTestId(ChallengeRaceHudSelectorsEnum.Root)).toBeVisible();
  await expect(page.getByText("0/3")).toBeVisible();

  const wrongCell = page.getByTestId(getCellTestId(wrongCellY, wrongCellX));
  const wrongValueButton = page.getByTestId(getValueButtonTestId(wrongValue));

  await wrongCell.click();
  await wrongValueButton.click();
  const mistakeOutline = wrongCell.getByTestId(FieldCellMistakeOutlineSelectorsEnum.Root);
  await expect(mistakeOutline).toBeVisible();
  await expect(page.getByText("1/3")).toBeVisible();
  await expect(mistakeOutline).toHaveCount(0);

  await wrongValueButton.click();
  await expect(page.getByText("2/3")).toBeVisible();

  await wrongValueButton.click();
  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible({
    timeout: challengeResultTimeoutMilliseconds,
  });

  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.YourTimeValue)).toBeVisible();
  await expect(
    page.getByTestId(ChallengeResultScreenSelectorsEnum.OpponentTimeValue),
  ).toBeVisible();
  await expect(page.getByText(/Out of mistakes/u).first()).toBeVisible();
  await expect(page.getByText("Did not finish the board")).toBeVisible();

  await page.getByTestId(ChallengeTryAgainButtonSelectorsEnum.Root).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();

  page.once("dialog", (dialog) => void dialog.accept());
  await quitCurrentGame(page);
});

test("shows the rival rating inline on a rated challenge loss", async ({ page }) => {
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.ratedLosingChallenge);
  await acceptSharedChallenge(page);

  const wrongCell = page.getByTestId(getCellTestId(wrongCellY, wrongCellX));
  const wrongValueButton = page.getByTestId(getValueButtonTestId(wrongValue));

  await wrongCell.click();
  await wrongValueButton.click();
  await wrongValueButton.click();
  await wrongValueButton.click();

  const resultScreen = page.getByTestId(ChallengeResultScreenSelectorsEnum.Root);
  await expect(resultScreen).toBeVisible({ timeout: challengeResultTimeoutMilliseconds });
  await expect(
    resultScreen.getByTestId(ChallengeResultScreenSelectorsEnum.OutcomeValue),
  ).toHaveText(/· SE \d+\.\d\+?/u);

  await page.getByTestId(ChallengeTryAgainButtonSelectorsEnum.Root).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();

  page.once("dialog", (dialog) => void dialog.accept());
  await quitCurrentGame(page);
});

test("starts the same board again after a loss", async ({ page }) => {
  await launchHome(page);
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });

  const firstRow = page.getByTestId(/^CellSelectors\.Cell\.0-\d$/u);
  const firstRowTexts = await firstRow.allTextContents();

  await page.getByTestId(getCellTestId(0, 1)).click();
  await page.getByTestId(getValueButtonTestId(1)).click();

  const wrongValueButton = page.getByTestId(getValueButtonTestId(wrongValue));

  await page.getByTestId(getCellTestId(0, 2)).click();
  await wrongValueButton.click();
  await wrongValueButton.click();
  await wrongValueButton.click();

  await expect(page.getByTestId(LoserScreenSelectorsEnum.Root)).toBeVisible({
    timeout: challengeResultTimeoutMilliseconds,
  });
  await expect(page.getByTestId(LoserScreenSelectorsEnum.ProgressValue)).toBeVisible();
  await expect(page.getByTestId(LoserScreenSelectorsEnum.MistakesValue)).toHaveText("3/3");

  await page.getByTestId(LoserScreenSelectorsEnum.RetryButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });
  await expect(page.getByText("0/3")).toBeVisible();
  await expect(firstRow).toHaveText(firstRowTexts);
});
