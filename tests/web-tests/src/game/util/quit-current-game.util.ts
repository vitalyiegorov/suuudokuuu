import { expect } from "@playwright/test";
import { GameScreenSelectorsEnum, HomeScreenSelectorsEnum } from "@suuudokuuu/game-app/selectors";

import type { Page } from "@playwright/test";

const homeScreenTimeoutMilliseconds = 3000;

export const quitCurrentGame = async (
  page: Page,
  quitButtonTestId: string = GameScreenSelectorsEnum.QuitButton,
): Promise<void> => {
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByTestId(quitButtonTestId).click();
  await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible({
    timeout: homeScreenTimeoutMilliseconds,
  });
};
