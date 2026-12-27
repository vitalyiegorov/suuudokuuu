import { expect, test } from "@playwright/test";
import {
  HomeScreenSelectorsEnum,
  ImportScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getVisibleByTestId } from "../src/browser/util/get-visible-by-test-id.util.ts";
import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

import type { Page } from "@playwright/test";

const typeInGapBeforeMiddleBlock = async (page: Page, middleTestId: string): Promise<void> => {
  const middleCell = page.getByTestId(middleTestId);
  await expect(middleCell).toBeVisible();
  const { height, width, x, y } = await middleCell.evaluate((cell) => {
    const bounds = cell.getBoundingClientRect();

    return { height: bounds.height, width: bounds.width, x: bounds.x, y: bounds.y };
  });

  await page.mouse.click(x - width - 1, y - height - 1);
  await page.keyboard.press("2");
};

test("selects the nearest cell when a click lands between two blocks of the game board", async ({
  page,
}) => {
  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await typeInGapBeforeMiddleBlock(page, getCellTestId(4, 4));

  await expect(page.getByTestId(getCellTestId(3, 3))).toHaveAccessibleName("Row 4, column 4, 2");
});

test("selects the nearest cell when a click lands between two blocks of the import board", async ({
  page,
}) => {
  await launchHome(page);
  await getVisibleByTestId(page, HomeScreenSelectorsEnum.ImportLink).click();
  await page.getByTestId(ImportScreenSelectorsEnum.TypeButton).click();
  await typeInGapBeforeMiddleBlock(page, `${ImportScreenSelectorsEnum.Cell}.4-4`);

  await expect(page.getByTestId(`${ImportScreenSelectorsEnum.Cell}.3-3`)).toHaveAccessibleName(
    "Row 4, column 4, 2",
  );
});
