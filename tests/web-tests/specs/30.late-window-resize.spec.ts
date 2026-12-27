import { expect, test } from '@playwright/test';
import { GameScreenSelectorsEnum, UndoButtonSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';

const phone = { width: 360, height: 640 };
const resizeDelayMilliseconds = 300;

test('restores the phone sizes of the game when the window reports its size late', async ({ page }) => {
    await page.addInitScript(delay => {
        const delayResize = (event: Event) => {
            if (event.isTrusted) {
                event.stopImmediatePropagation();
                setTimeout(() => {
                    window.dispatchEvent(new Event('resize'));
                }, delay);
            }
        };

        window.addEventListener('resize', delayResize, true);
    }, resizeDelayMilliseconds);
    await page.setViewportSize(phone);
    await launchHome(page);
    await startNewGame(page);
    const undo = page.getByTestId(UndoButtonSelectorsEnum.Root);
    const score = page.getByTestId(GameScreenSelectorsEnum.Score);
    await expect(undo).toHaveCSS('width', '52px');
    await expect(score).toHaveCSS('font-size', '14px');

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(undo).toHaveCSS('width', '54px');
    await expect(score).toHaveCSS('font-size', '16px');

    await page.setViewportSize(phone);
    await expect(undo).toHaveCSS('width', '52px');
    await expect(score).toHaveCSS('font-size', '14px');
});
