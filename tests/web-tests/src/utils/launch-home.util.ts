import { expect } from '@playwright/test';
import { HomeScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import type { Page } from '@playwright/test';

const homeLaunchTimeoutMilliseconds = 15000;

export const launchHome = async (page: Page): Promise<void> => {
    await page.goto('/play');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible({ timeout: homeLaunchTimeoutMilliseconds });
};
