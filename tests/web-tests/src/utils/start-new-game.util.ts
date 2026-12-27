import { expect } from '@playwright/test';
import { GameScreenSelectorsEnum, HomeScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import type { Page } from '@playwright/test';

const gameScreenTimeoutMilliseconds = 15000;

export const startNewGame = async (page: Page): Promise<void> => {
    await page.getByTestId(HomeScreenSelectorsEnum.StartButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).not.toBeVisible();
    await expect(page.getByTestId(/^CellSelectors\.Cell\./u).first()).toBeVisible();
    await expect(page.getByTestId(/^AvailableValueItemSelectors\.Button\./u).first()).toBeVisible();
};
