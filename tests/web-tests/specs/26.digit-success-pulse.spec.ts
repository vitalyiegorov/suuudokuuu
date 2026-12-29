import { expect, test } from "@playwright/test";
import { GameScreenSelectorsEnum, SharedScreenSelectorsEnum } from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

declare global {
  interface Window {
    buttonTransforms: Set<string>;
    pulsedCells: Set<string>;
  }
}

const gameScreenTimeoutMilliseconds = 15000;
const wrongValue = 4;

test("moves only the cell that receives a digit and lets it settle again", async ({ page }) => {
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });

  await page.evaluate(() => {
    window.pulsedCells = new Set();

    for (const cell of document.querySelectorAll('[data-testid^="CellSelectors.Cell."]')) {
      new MutationObserver(() => {
        if (getComputedStyle(cell).zIndex === "2") {
          window.pulsedCells.add(cell.getAttribute("data-testid") ?? "");
        }
      }).observe(cell, { attributeFilter: ["style"] });
    }
  });

  const readPulsedCells = () => page.evaluate(() => [...window.pulsedCells]);
  const forgetPulsedCells = () => page.evaluate(() => window.pulsedCells.clear());
  const firstCell = page.getByTestId(getCellTestId(0, 1));
  const secondCell = page.getByTestId(getCellTestId(0, 2));

  await firstCell.click();
  await page.getByTestId(getValueButtonTestId(wrongValue)).click();
  await expect(page.getByText("1/3").first()).toBeAttached();
  await expect(firstCell).toHaveCSS("z-index", "0");
  expect(await readPulsedCells()).toEqual([getCellTestId(0, 1)]);

  await forgetPulsedCells();
  await page.getByTestId(getValueButtonTestId(1)).click();
  await expect.poll(readPulsedCells).toEqual([getCellTestId(0, 1)]);
  await expect(firstCell).toHaveCSS("z-index", "0");

  await forgetPulsedCells();
  await secondCell.click();
  await page.getByTestId(getValueButtonTestId(2)).click();
  await expect.poll(readPulsedCells).toEqual([getCellTestId(0, 2)]);
  await expect(secondCell).toHaveCSS("z-index", "0");
  expect(await readPulsedCells()).toEqual([getCellTestId(0, 2)]);
});

test("keeps the button of a correct digit calm when the next cell is selected at once", async ({
  page,
}) => {
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });

  const placedCell = page.getByTestId(getCellTestId(0, 1));
  const nextCell = page.getByTestId(getCellTestId(0, 2));
  const button = page.getByTestId(getValueButtonTestId(1));
  const countShakes = () =>
    page.evaluate(
      () => [...window.buttonTransforms].filter((transform) => transform !== "none").length,
    );

  await button.evaluate((element) => {
    window.buttonTransforms = new Set();
    new MutationObserver(() => {
      const { transform } = getComputedStyle(element);
      window.buttonTransforms.add(new DOMMatrix(transform).isIdentity ? "none" : transform);
    }).observe(element, { attributeFilter: ["style"] });
  });

  await placedCell.click();
  await button.click();
  await nextCell.click();
  await expect(placedCell).toHaveCSS("z-index", "0");
  expect(await countShakes()).toBe(0);

  await button.click();
  await expect(page.getByText("1/3").first()).toBeAttached();
  await expect.poll(countShakes).toBeGreaterThan(0);
});
