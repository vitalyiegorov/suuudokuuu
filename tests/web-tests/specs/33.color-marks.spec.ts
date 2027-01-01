import { expect, test } from "@playwright/test";
import {
  GameMarkPadSelectorsEnum,
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  InputModeButtonSelectorsEnum,
  MarkModeButtonSelectorsEnum,
  SettingsScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
  UndoButtonSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

import type { Page } from "@playwright/test";

const blueMarkPattern = /, blue circle$/u;
const yellowMarkPattern = /, yellow triangle$/u;

const expectMarks = async (page: Page, blueCount: number, yellowCount: number): Promise<void> => {
  const board = page.getByTestId(GameScreenSelectorsEnum.Root);

  await expect(board.getByLabel(blueMarkPattern)).toHaveCount(blueCount);
  await expect(board.getByLabel(yellowMarkPattern)).toHaveCount(yellowCount);
};

test("marks cells in two colors, clears one color, takes the clear back and keeps the marks after a reload", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);

  const markModeButton = page.getByTestId(MarkModeButtonSelectorsEnum.Root);

  await expect(markModeButton).toHaveAttribute("aria-pressed", "false");
  await markModeButton.click();
  await expect(markModeButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId(GameMarkPadSelectorsEnum.Tip)).toBeVisible();

  await page.getByTestId(getCellTestId(0, 0)).click();
  await page.getByTestId(getCellTestId(4, 4)).click();
  await expect(page.getByTestId(GameMarkPadSelectorsEnum.Tip)).toBeHidden();
  await page.getByTestId(`${GameMarkPadSelectorsEnum.Swatch}.YELLOW`).click();
  await page.getByTestId(getCellTestId(8, 8)).click();
  await page.getByTestId(getCellTestId(4, 4)).click();
  await expectMarks(page, 1, 2);

  await page.getByTestId(GameMarkPadSelectorsEnum.ClearColorButton).dblclick();
  await expectMarks(page, 1, 0);

  await page.getByTestId(UndoButtonSelectorsEnum.Root).click();
  await expectMarks(page, 1, 2);

  await page.getByTestId(GameMarkPadSelectorsEnum.DoneButton).click();
  await expect(markModeButton).toHaveAttribute("aria-pressed", "false");
  await page.getByTestId(GameScreenSelectorsEnum.QuitButton).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();

  await page.goto("/play");
  await page.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
  await expectMarks(page, 1, 2);
});

test("asks before it clears marks in Hardcore, where nothing can be undone", async ({ page }) => {
  const questions: string[] = [];

  await launchHome(page);
  await openSharedPuzzle(page, SharedLinksConstant.hardcoreHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();

  await page.getByTestId(MarkModeButtonSelectorsEnum.Root).click();
  await page.getByTestId(getCellTestId(0, 0)).click();
  await expectMarks(page, 1, 0);

  page.once("dialog", (dialog) => {
    questions.push(dialog.message());

    return dialog.dismiss();
  });
  await page.getByTestId(GameMarkPadSelectorsEnum.ClearColorButton).click();
  await expectMarks(page, 1, 0);

  page.once("dialog", (dialog) => {
    questions.push(dialog.message());

    return dialog.accept();
  });
  await page.getByTestId(GameMarkPadSelectorsEnum.ClearAllButton).click();
  await expectMarks(page, 0, 0);
  await page.keyboard.press("ControlOrMeta+z");
  await expectMarks(page, 0, 0);

  expect(questions).toStrictEqual([
    "Clear all blue circles?\nThere is no Undo button in Hardcore",
    "Clear all color marks?\nThere is no Undo button in Hardcore",
  ]);
});

test("takes a mark back with Ctrl+Z on a keyboard that swaps Z and Y", async ({ page }) => {
  await launchHome(page);
  await startNewGame(page);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("c");
  await page.keyboard.press("Space");
  await expectMarks(page, 1, 0);

  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent("keydown", { code: "KeyY", ctrlKey: true, key: "z", bubbles: true }),
    ),
  );
  await expectMarks(page, 0, 0);
});

test("leaves notes with one tap after the marks were switched off while marking", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);

  const inputModeButton = page.getByTestId(InputModeButtonSelectorsEnum.Root);

  await inputModeButton.click();
  await page.getByTestId(MarkModeButtonSelectorsEnum.Root).click();
  await page.getByTestId(GameScreenSelectorsEnum.SettingsButton).click();
  await page.getByTestId(SettingsScreenSelectorsEnum.ColorMarksSwitch).click();
  await page.goBack();
  await expect(page.getByTestId(MarkModeButtonSelectorsEnum.Root)).toBeHidden();
  await expect(inputModeButton).toHaveAttribute("aria-pressed", "true");
  await inputModeButton.click();
  await expect(inputModeButton).toHaveAttribute("aria-pressed", "false");
});
