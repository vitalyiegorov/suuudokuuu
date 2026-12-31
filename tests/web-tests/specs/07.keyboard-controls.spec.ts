import { expect, test } from "@playwright/test";
import {
  AutoCandidatesButtonSelectorsEnum,
  CandidateInputItemSelectorsEnum,
  ChallengeResultScreenSelectorsEnum,
  GameScreenSelectorsEnum,
  HintPanelSelectorsEnum,
  HomeScreenSelectorsEnum,
  PauseScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { acceptSharedChallenge } from "../src/share/util/accept-shared-challenge.util.ts";
import { openSharedChallenge } from "../src/share/util/open-shared-challenge.util.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

declare global {
  interface Window {
    releaseFrames: () => void;
  }
}

const winningChallengeResultTimeoutMilliseconds = 5000;
const heldSaveWaitMilliseconds = 300;
const clockPollMilliseconds = 50;
const wrongCellY = 0;
const wrongCellX = 4;

test("wins a shared challenge using only the keyboard", async ({ page }) => {
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.winningChallenge);
  await acceptSharedChallenge(page);

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("2");

  await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible({
    timeout: winningChallengeResultTimeoutMilliseconds,
  });
});

test("escape goes to the play screen and keeps the run", async ({ page }) => {
  await launchHome(page);
  await startNewGame(page);

  await page.keyboard.press("ArrowDown");

  await page.keyboard.press("Escape");

  await page.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
});

test("opens a hint with the H key and pauses with the P key", async ({ page }) => {
  await launchHome(page);
  await startNewGame(page);

  await page.keyboard.press("h");
  await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).not.toBeVisible();

  await page.keyboard.down("p");
  await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible();
  await page.keyboard.down("p");
  await page.keyboard.up("p");
  await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible();
});

test("shows a placed digit before its score and saves both when paused before a paint", async ({
  page,
}) => {
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
  const cell = page.getByTestId(getCellTestId(0, 1));
  const score = page.getByTestId(GameScreenSelectorsEnum.Score);
  await cell.click();
  await page.evaluate(() => {
    const paint = window.requestAnimationFrame.bind(window);
    const heldFrames: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (callback) => heldFrames.push(callback);
    window.releaseFrames = () => {
      window.requestAnimationFrame = paint;
      for (const callback of heldFrames) {
        paint(callback);
      }
    };
  });

  const time = page.getByTestId(GameScreenSelectorsEnum.Time);
  await page.waitForFunction(
    ([element, shownTime]) => element.textContent !== shownTime,
    [await time.elementHandle(), await time.textContent()] as const,
    { polling: clockPollMilliseconds },
  );
  await page.getByTestId(getValueButtonTestId(1)).click();
  await expect(cell).toHaveAttribute("aria-label", "Row 1, column 2, 1");
  await page.waitForTimeout(heldSaveWaitMilliseconds);
  await expect(score).toHaveText("0");

  await page.keyboard.press("p");
  await expect(page.getByTestId(PauseScreenSelectorsEnum.ScoreValue)).not.toHaveText("0");

  await page.evaluate(() => window.releaseFrames());
  await page.getByTestId(PauseScreenSelectorsEnum.ResumeButton).click();
  await expect(cell).toHaveAttribute("aria-label", "Row 1, column 2, 1");
  await expect(score).not.toHaveText("0");
});

test("toggles pencil mode with Space and the N key, and marks a pencil candidate with Shift+Digit without switching modes", async ({
  page,
}) => {
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.losingChallenge);
  await acceptSharedChallenge(page);

  await page.getByTestId(getCellTestId(wrongCellY, wrongCellX)).click();

  await expect(page.getByTestId(getValueButtonTestId(5))).toBeVisible();

  await page.keyboard.press("Space");
  await expect(page.getByTestId(`${CandidateInputItemSelectorsEnum.Button}.5`)).toBeVisible();

  await page.keyboard.press("Space");
  await expect(page.getByTestId(getValueButtonTestId(5))).toBeVisible();

  await page.keyboard.press("n");
  await expect(page.getByTestId(`${CandidateInputItemSelectorsEnum.Button}.5`)).toBeVisible();

  await page.keyboard.press("n");
  await expect(page.getByTestId(getValueButtonTestId(5))).toBeVisible();

  await page.keyboard.press("Shift+5");

  await expect(page.getByText("0/3")).toBeVisible();
  await expect(page.getByTestId(getValueButtonTestId(5))).toBeVisible();

  await page.keyboard.press("Space");

  const markedCandidate = page.getByTestId(`${CandidateInputItemSelectorsEnum.Button}.5`);
  const unmarkedCandidate = page.getByTestId(`${CandidateInputItemSelectorsEnum.Button}.6`);
  await expect(markedCandidate).toBeVisible();

  const markedColor = await markedCandidate.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  const unmarkedColor = await unmarkedCandidate.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  expect(markedColor).not.toBe(unmarkedColor);
});

test("toggles auto-candidates with the A key", async ({ page }) => {
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.losingChallenge);
  await acceptSharedChallenge(page);

  await page.getByTestId(getCellTestId(wrongCellY, wrongCellX)).click();

  const tipsButton = page.getByTestId(AutoCandidatesButtonSelectorsEnum.Root);
  const initialColor = await tipsButton.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  await page.keyboard.press("a");
  await expect
    .poll(() => tipsButton.evaluate((element) => getComputedStyle(element).backgroundColor))
    .not.toBe(initialColor);

  await page.keyboard.press("a");
  await expect
    .poll(() => tipsButton.evaluate((element) => getComputedStyle(element).backgroundColor))
    .toBe(initialColor);
});

test("leaves browser shortcuts held with Ctrl, Cmd or Alt to the browser", async ({ page }) => {
  await launchHome(page);
  await openSharedChallenge(page, SharedLinksConstant.losingChallenge);
  await acceptSharedChallenge(page);

  const cell = page.getByTestId(getCellTestId(wrongCellY, wrongCellX));
  await cell.click();

  await page.keyboard.press("Control+5");
  await page.keyboard.press("Meta+5");
  await page.keyboard.press("Alt+ArrowRight");
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Control+n");

  await expect(cell).toHaveAttribute("aria-label", "Row 1, column 5, empty");
  await expect(page.getByTestId(getValueButtonTestId(5))).toBeVisible();

  await page.keyboard.press("Shift+5");

  await expect(cell).toHaveAttribute("aria-label", "Row 1, column 5, empty, notes 5");
});

test("keeps the root game screen out of the tab order so Tab and Space never outline the whole viewport", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);

  const root = page.getByTestId(GameScreenSelectorsEnum.Root);
  await expect(root).toHaveAttribute("tabindex", "-1");
  await expect(root).toHaveCSS("outline-style", "none");

  await page.keyboard.press("Tab");

  const focusedTestId = await page.evaluate(
    () => document.activeElement?.getAttribute("data-testid") ?? "",
  );
  expect(focusedTestId).not.toBe(GameScreenSelectorsEnum.Root);

  await root.focus();
  const scrollYBeforeSpace = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("Space");
  const scrollYAfterSpace = await page.evaluate(() => window.scrollY);

  expect(scrollYAfterSpace).toBe(scrollYBeforeSpace);
  await expect(root).toHaveCSS("outline-style", "none");
});
