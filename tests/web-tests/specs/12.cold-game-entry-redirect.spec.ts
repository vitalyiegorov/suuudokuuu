import { expect, test } from '@playwright/test';
import { GameScreenSelectorsEnum, HomeScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';

test('redirects a cold /game entry with no active game back to home', async ({ page }) => {
    await page.goto('/game');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await expect(page).toHaveURL('/play');
});

test('redirects a cold /rating-explainer entry with an unparseable rating back to home', async ({ page }) => {
    await page.goto('/rating-explainer/abc');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await expect(page).toHaveURL('/play');
});

test('does not redirect /game away once a game is actually running', async ({ page }) => {
    await launchHome(page);
    await startNewGame(page);
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
    await expect(page).toHaveURL('/game');
});
