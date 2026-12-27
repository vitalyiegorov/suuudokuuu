import { expect, test } from '@playwright/test';
import {
    DifficultyComplexityOptionSelectorsEnum,
    GameScreenSelectorsEnum,
    HomeScreenSelectorsEnum,
    PauseScreenSelectorsEnum,
    SharedScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { bringAppToForeground } from '../src/browser/util/bring-app-to-foreground.util.ts';
import { sendAppToBackground } from '../src/browser/util/send-app-to-background.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';
import { quitCurrentGame } from '../src/game/util/quit-current-game.util.ts';
import { SharedLinksConstant } from '../src/share/constant/shared-links.constant.ts';
import { openSharedPuzzle } from '../src/share/util/open-shared-puzzle.util.ts';

const gameScreenTimeoutMilliseconds = 15000;
const pauseScreenTimeoutMilliseconds = 10000;
const backgroundedMilliseconds = 3000;
const infinityOptionTestId = `${DifficultyComplexityOptionSelectorsEnum.Option}.Infinity`;

test('starts a curated Infinity puzzle from the home screen with its rating visible on pause', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await launchHome(page);

    const homeScreen = page.getByTestId(HomeScreenSelectorsEnum.Root);
    const slider = page.getByRole('slider', { name: 'Difficulty' });
    await slider.click();
    await expect(homeScreen.getByText('Deep focus', { exact: true })).toBeVisible();

    const sliderBox = await slider.boundingBox();
    if (sliderBox === null) {
        throw new Error('Difficulty slider has no bounding box');
    }

    const sliderMiddle = sliderBox.y + sliderBox.height / 2;
    await page.mouse.move(sliderBox.x + sliderBox.width / 2, sliderMiddle);
    await page.mouse.down();
    await page.mouse.move(sliderBox.x + sliderBox.width - 1, sliderMiddle, { steps: 5 });
    await page.mouse.up();
    await expect(homeScreen.getByText('World-record puzzles', { exact: true })).toBeVisible();

    expect(pageErrors).toEqual([]);

    await page.getByTestId(HomeScreenSelectorsEnum.StartButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });

    await sendAppToBackground(page);
    await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible({ timeout: pauseScreenTimeoutMilliseconds });
    await bringAppToForeground(page);

    await expect(page.getByTestId(PauseScreenSelectorsEnum.DetailsValue)).toHaveText(/Infinity · \d+\.\d\+? · /u);

    expect(pageErrors).toEqual([]);

    await quitCurrentGame(page, PauseScreenSelectorsEnum.QuitButton);
});

test('round-trips a shared Infinity link end to end with its rating carried onto the pause screen', async ({ page }) => {
    await launchHome(page);
    await openSharedPuzzle(page, SharedLinksConstant.infinityPuzzle);

    const meta = page.getByTestId(SharedScreenSelectorsEnum.Meta);
    await expect(meta.getByText('Infinity · 11.9', { exact: true })).toBeVisible();

    await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });

    await sendAppToBackground(page);
    await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible({ timeout: pauseScreenTimeoutMilliseconds });
    await bringAppToForeground(page);
    await expect(page.getByTestId(PauseScreenSelectorsEnum.DetailsValue)).toHaveText(/Infinity · 11\.9/u);

    await quitCurrentGame(page, PauseScreenSelectorsEnum.QuitButton);
});

test('starts the clock of an Infinity run opened in the background when the document returns, then pauses on the next leave', async ({
    page
}) => {
    await launchHome(page);
    await page.getByTestId(infinityOptionTestId).click();
    await sendAppToBackground(page);
    await page.getByTestId(HomeScreenSelectorsEnum.StartButton).click();

    const gameTime = page.getByTestId(GameScreenSelectorsEnum.Time);
    await expect(gameTime).toHaveText('00:00', { timeout: gameScreenTimeoutMilliseconds });
    await page.waitForTimeout(backgroundedMilliseconds);
    await expect(gameTime).toHaveText('00:00');
    await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeHidden();

    await bringAppToForeground(page);
    await expect(gameTime).toHaveText(/^00:0[12]$/u);

    await sendAppToBackground(page);
    await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible({ timeout: pauseScreenTimeoutMilliseconds });
    await bringAppToForeground(page);

    await expect(page.getByTestId(PauseScreenSelectorsEnum.DetailsValue)).toHaveText(/Infinity · \d+\.\d\+? · /u);
    await quitCurrentGame(page, PauseScreenSelectorsEnum.QuitButton);
});

test('pauses an Infinity run when the document hides right after the game reads it as active', async ({ page }) => {
    await launchHome(page);
    await page.getByTestId(infinityOptionTestId).click();
    await page.evaluate(gameScreenTestId => {
        const defineVisibility = (getVisibility: () => DocumentVisibilityState) =>
            Object.defineProperty(document, 'visibilityState', { configurable: true, get: getVisibility });

        defineVisibility(() => {
            if (document.querySelector(`[data-testid="${gameScreenTestId}"]`) !== null) {
                defineVisibility(() => 'visible');
                queueMicrotask(() => {
                    defineVisibility(() => 'hidden');
                    document.dispatchEvent(new Event('visibilitychange'));
                });
            }

            return 'visible';
        });
    }, GameScreenSelectorsEnum.Root);
    await page.getByTestId(HomeScreenSelectorsEnum.StartButton).click();
    await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
    await bringAppToForeground(page);

    await expect(page.getByTestId(PauseScreenSelectorsEnum.TimeValue)).toHaveText('00:00');
    await quitCurrentGame(page, PauseScreenSelectorsEnum.QuitButton);
});
