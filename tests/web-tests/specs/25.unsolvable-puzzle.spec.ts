import { expect, test } from '@playwright/test';
import { HomeScreenSelectors, SharedScreenSelectors } from '@suuudokuuu/app/src/selectors';

import { unsolvableSharedPuzzleEncodedConstant } from '../src/constants/shared-challenge-links.constant';
import { launchHome } from '../src/utils/launch-home.util';
import { openSharedPuzzle } from '../src/utils/open-shared-puzzle.util';
import { startNewGame } from '../src/utils/start-new-game.util';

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

    await openSharedPuzzle(page, unsolvableSharedPuzzleEncodedConstant);
    await page.getByTestId(SharedScreenSelectors.ConfirmButton).click();

    await expect.poll(() => dialogMessages).toEqual([invalidSudokuDialog]);
    await expect(page.getByTestId(HomeScreenSelectors.Root)).toBeVisible();
    await expect(page.getByTestId(HomeScreenSelectors.ResumeButton)).toHaveCount(0);
});

test('reports a saved game that can no longer be opened once and starts without it', async ({ page }) => {
    await page.addInitScript(() => {
        const breakPuzzle = (value: unknown) => (typeof value === 'string' ? value.replace(/^[1-9.]{2}(?=[1-9.]{79}$)/u, '11') : value);

        window.Worker = class extends Worker {
            override postMessage(message: unknown) {
                super.postMessage(
                    Array.isArray(message)
                        ? message.map((part: unknown) => (Array.isArray(part) ? part.map(value => breakPuzzle(value)) : part))
                        : message,
                    []
                );
            }
        };
    });
    await launchHome(page);
    await startNewGame(page);

    const dialogMessages = acceptDialogs(page);

    await launchHome(page);
    await expect.poll(() => dialogMessages).toEqual([invalidSudokuDialog]);
    await expect(page.getByTestId(HomeScreenSelectors.ResumeButton)).toHaveCount(0);

    await launchHome(page);
    await expect(page.getByTestId(HomeScreenSelectors.ResumeButton)).toHaveCount(0);
    expect(dialogMessages).toHaveLength(1);
});
