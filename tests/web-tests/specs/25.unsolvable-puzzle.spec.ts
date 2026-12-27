import { expect, test } from '@playwright/test';
import { HomeScreenSelectorsEnum, SharedScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { rewriteDatabaseMessages } from '../src/browser/util/rewrite-database-messages.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';
import { SharedLinksConstant } from '../src/share/constant/shared-links.constant.ts';
import { openSharedPuzzle } from '../src/share/util/open-shared-puzzle.util.ts';

import type { Page } from '@playwright/test';

const invalidSudokuDialog = 'Invalid Sudoku\n';

const acceptDialogs = (page: Page): string[] => {
    const dialogMessages: string[] = [];

    page.on('dialog', async dialog => {
        dialogMessages.push(dialog.message());
        await dialog.accept();
    });

    return dialogMessages;
};

test('reports a shared puzzle without a solution by its title only and returns home', async ({ page }) => {
    const dialogMessages = acceptDialogs(page);

    await openSharedPuzzle(page, SharedLinksConstant.unsolvablePuzzle);
    await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();

    await expect.poll(() => dialogMessages).toEqual([invalidSudokuDialog]);
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toHaveCount(0);
});

test('reports a saved game that can no longer be opened once and starts without it', async ({ page }) => {
    await rewriteDatabaseMessages(page, '^[1-9.]{2}(?=[1-9.]{79}$)', '11');
    await launchHome(page);
    await startNewGame(page);

    const dialogMessages = acceptDialogs(page);

    await launchHome(page);
    await expect.poll(() => dialogMessages).toEqual([invalidSudokuDialog]);
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toHaveCount(0);

    await launchHome(page);
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toHaveCount(0);
    expect(dialogMessages).toHaveLength(1);
});
