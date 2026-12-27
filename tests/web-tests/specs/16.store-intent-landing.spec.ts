import { expect, test } from '@playwright/test';
import {
    ChallengeModeSwitchSelectorsEnum,
    HomeScreenIntentSpotlightSelectorsEnum,
    HomeScreenSelectorsEnum,
    RatingExplainerSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { pushStackRoute } from '../src/browser/util/push-stack-route.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';

test('an intent arriving over a scrolled Home brings the spotlight into view', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 667 });
    await launchHome(page);
    const home = page.getByTestId(HomeScreenSelectorsEnum.Root);
    const openIntentOverHome = async () => {
        await home.evaluate(homeScreen => {
            homeScreen.scrollTop = homeScreen.scrollHeight;
        });
        await pushStackRoute(home, 'start/[intent]', { intent: 'expert' });
    };
    await openIntentOverHome();
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).toBeVisible();
    await expect.poll(() => home.evaluate(homeScreen => homeScreen.scrollTop)).toBe(0);
    await openIntentOverHome();
    await expect.poll(() => home.evaluate(homeScreen => homeScreen.scrollTop)).toBe(0);
});

test('the techniques landing keeps Start above the tab bar on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 667 });
    await page.goto('/start/techniques');
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).toBeVisible();
    const startButtonBottom = await page
        .getByTestId(HomeScreenSelectorsEnum.StartButton)
        .evaluate(element => element.getBoundingClientRect().bottom);
    const tabBarTop = await page.getByRole('tab', { name: 'Play', exact: true }).evaluate(element => element.getBoundingClientRect().top);

    expect(startButtonBottom).toBeLessThan(tabBarTop);
});

test('expert link applies Nightmare and Standard, then dismisses without changing setup', async ({ page }) => {
    await page.goto('/start/expert');
    const spotlight = page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT);
    await expect(spotlight).toBeVisible();
    await expect(spotlight.getByText('Ready for a real challenge')).toBeVisible();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Nightmare · Standard');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).not.toContainText('Challenge');
    await page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.DISMISS).click();
    await expect(spotlight).not.toBeVisible();
    await expect(page).not.toHaveURL(/intent=/u);
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Nightmare · Standard');
});

test('quiet link disables challenge mode and persists Easy with Relaxed mistakes', async ({ page }) => {
    await launchHome(page);
    await page.getByTestId(ChallengeModeSwitchSelectorsEnum.Root).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Challenge');
    await page.goto('/start/quiet');
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).toBeVisible();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Easy · Relaxed');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).not.toContainText('Challenge');
    await page.goto('/play');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Easy · Relaxed');
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).not.toBeVisible();
});

test('techniques link offers the rating explainer and finished-game replay guidance', async ({ page }) => {
    await page.goto('/start/techniques');
    const spotlight = page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT);
    await expect(spotlight).toBeVisible();
    await expect(spotlight).toContainText('Replay finished puzzles move by move from History');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Hard · Standard');
    await page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.RATING_LINK).click();
    await expect(page).toHaveURL(/\/rating-explainer\//u);
    await expect(page.getByTestId(RatingExplainerSelectorsEnum.Root)).toBeVisible();
});

test('unknown and repeated intent params leave the saved setup unchanged', async ({ page }) => {
    await page.goto('/start/quiet');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Easy · Relaxed');
    await page.goto('/start/unknown');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Easy · Relaxed');
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).not.toBeVisible();
    await page.goto('/play?intent=expert&intent=quiet');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText('Easy · Relaxed');
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).not.toBeVisible();
});

test('an intent link preserves an existing run and Start still asks before replacing it', async ({ page }) => {
    await launchHome(page);
    await startNewGame(page);
    await page.goto('/start/expert');
    await expect(page.getByTestId(HomeScreenIntentSpotlightSelectorsEnum.ROOT)).toBeVisible();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
    page.once('dialog', async dialog => {
        expect(dialog.message()).toContain('Stop current run?');
        await dialog.dismiss();
    });
    await page.getByTestId(HomeScreenSelectorsEnum.StartButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
});
