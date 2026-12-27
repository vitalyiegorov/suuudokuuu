import { expect, test } from '@playwright/test';
import {
    GameScreenSelectorsEnum,
    HeaderBackButtonSelectorsEnum,
    HomeScreenSelectorsEnum,
    PauseScreenSelectorsEnum,
    SettingsScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';

const settingsStayMilliseconds = 4000;
const timerAdvanceWaitMilliseconds = 2500;

const parseTimerSeconds = (timerText: string): number => {
    const [minutesText, secondsText] = timerText.split(':');

    return Number(minutesText) * 60 + Number(secondsText);
};

test('pauses the timer in settings and resumes the persisted game after reload', async ({ page }) => {
    await launchHome(page);
    await startNewGame(page);

    const timerLocator = page.getByTestId(GameScreenSelectorsEnum.Time);
    const pausedText = await timerLocator.textContent();
    const pausedSeconds = parseTimerSeconds(pausedText ?? '0:00');
    const pauseStartedAt = Date.now();

    await page.getByTestId(GameScreenSelectorsEnum.SettingsButton).click();
    await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();
    await page.waitForTimeout(settingsStayMilliseconds);

    await page.getByTestId(HeaderBackButtonSelectorsEnum.Root).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();

    const returnedText = await timerLocator.textContent();
    const returnedSeconds = parseTimerSeconds(returnedText ?? '0:00');
    const wallElapsedSeconds = (Date.now() - pauseStartedAt) / 1000;

    expect(wallElapsedSeconds - (returnedSeconds - pausedSeconds)).toBeGreaterThanOrEqual(3);

    await page.waitForTimeout(timerAdvanceWaitMilliseconds);
    await expect.poll(async () => parseTimerSeconds((await timerLocator.textContent()) ?? '0:00')).toBeGreaterThan(returnedSeconds);
    const advancedText = await timerLocator.textContent();
    const advancedSeconds = parseTimerSeconds(advancedText ?? '0:00');

    expect(advancedSeconds).toBeGreaterThan(returnedSeconds);

    await page.goto('/play');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();

    await page.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();

    const resumedText = await timerLocator.textContent();
    const resumedSeconds = parseTimerSeconds(resumedText ?? '0:00');

    expect(resumedSeconds).toBeGreaterThanOrEqual(advancedSeconds);
});

test('copies the puzzle link when the browser cannot share', async ({ page }) => {
    await page.addInitScript(() => {
        Object.defineProperty(window.navigator, 'share', { value: undefined });
        Object.defineProperty(window.navigator, 'canShare', { value: undefined });
    });
    await launchHome(page);
    await startNewGame(page);
    await page.getByTestId(GameScreenSelectorsEnum.PauseButton).click();

    const [dialogMessage] = await Promise.all([
        page.waitForEvent('dialog').then(async dialog => {
            await dialog.accept();

            return dialog.message();
        }),
        page.getByTestId(PauseScreenSelectorsEnum.ShareButton).click()
    ]);

    expect(dialogMessage).toMatch(/^Link copied\n.+\/shared\/.+$/u);
});
