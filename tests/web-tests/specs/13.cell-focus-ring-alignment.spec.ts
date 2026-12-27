import { expect, test } from '@playwright/test';

import { getCellTestId } from '../src/game/util/get-cell-test-id.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';

test('keeps board cells out of the tab order so the green selection stays the only cell indicator', async ({ page }) => {
    await launchHome(page);
    await startNewGame(page);

    const clickedCell = page.getByTestId(getCellTestId(4, 4));
    await clickedCell.click();

    await expect(clickedCell).toHaveAttribute('tabindex', '-1');
    await expect(clickedCell).toHaveCSS('outline-style', 'none');

    await page.keyboard.press('ArrowDown');

    await expect(clickedCell).toHaveCSS('outline-style', 'none');
});

test('moves tab focus to a real control instead of walking through all 81 cells', async ({ page }) => {
    await launchHome(page);
    await startNewGame(page);

    await page.getByTestId(getCellTestId(4, 4)).click();
    await page.keyboard.press('Tab');

    const focusedTestId = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');

    expect(focusedTestId).not.toMatch(/^CellSelectors\.Cell\./u);
});
