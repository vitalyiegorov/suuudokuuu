import { expect, test } from '@playwright/test';
import { GameScreenSelectorsEnum, SharedScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { revealHintSharedPuzzleEncodedConstant } from '../src/constants/shared-challenge-links.constant.ts';
import { openSharedPuzzle } from '../src/utils/open-shared-puzzle.util.ts';
import { cellTestId, valueButtonTestId } from '../src/utils/test-id.util.ts';

declare global {
    interface Window {
        pulsedCells: Set<string>;
    }
}

const gameScreenTimeoutMilliseconds = 15000;
const wrongValue = 4;

test('pulses only the cell that receives a correct digit and lets it settle again', async ({ page }) => {
    await openSharedPuzzle(page, revealHintSharedPuzzleEncodedConstant);
    await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });

    await page.evaluate(() => {
        window.pulsedCells = new Set();

        for (const cell of document.querySelectorAll('[data-testid^="CellSelectors.Cell."]')) {
            new MutationObserver(() => {
                if (getComputedStyle(cell).zIndex === '2') {
                    window.pulsedCells.add(cell.getAttribute('data-testid') ?? '');
                }
            }).observe(cell, { attributeFilter: ['style'] });
        }
    });

    const readPulsedCells = () => page.evaluate(() => [...window.pulsedCells]);
    const forgetPulsedCells = () => page.evaluate(() => window.pulsedCells.clear());
    const firstCell = page.getByTestId(cellTestId(0, 1));
    const secondCell = page.getByTestId(cellTestId(0, 2));

    await firstCell.click();
    await page.getByTestId(valueButtonTestId(wrongValue)).click();
    await expect(page.getByText('1/3').first()).toBeAttached();
    expect(await readPulsedCells()).toEqual([]);

    await page.getByTestId(valueButtonTestId(1)).click();
    await expect.poll(readPulsedCells).toEqual([cellTestId(0, 1)]);
    await expect(firstCell).toHaveCSS('z-index', '0');

    await forgetPulsedCells();
    await secondCell.click();
    await page.getByTestId(valueButtonTestId(2)).click();
    await expect.poll(readPulsedCells).toEqual([cellTestId(0, 2)]);
    await expect(secondCell).toHaveCSS('z-index', '0');
    expect(await readPulsedCells()).toEqual([cellTestId(0, 2)]);
});
