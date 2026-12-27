import { expect, test } from '@playwright/test';
import {
    DailyScreenSelectorsEnum,
    HistoryScreenSelectorsEnum,
    HomeScreenSelectorsEnum,
    MainTabLayoutSelectorsEnum,
    SettingsScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';
import vercelConfig from '@suuudokuuu/game-app/vercel.json';

import { launchHome } from '../src/game/util/launch-home.util.ts';

import type { Page } from '@playwright/test';

const tabs = [
    { tab: MainTabLayoutSelectorsEnum.Daily, path: '/daily', screen: DailyScreenSelectorsEnum.Root },
    { tab: MainTabLayoutSelectorsEnum.Stats, path: '/history', screen: HistoryScreenSelectorsEnum.Root },
    { tab: MainTabLayoutSelectorsEnum.Settings, path: '/settings', screen: SettingsScreenSelectorsEnum.Root },
    { tab: MainTabLayoutSelectorsEnum.Play, path: '/play', screen: HomeScreenSelectorsEnum.Root }
] as const;

const spaRoutePatterns = vercelConfig.routes.flatMap(route =>
    'dest' in route && route.dest === '/_app/index.html' ? [new RegExp(route.src, 'u')] : []
);

const expectTabScreen = async (page: Page, { tab, path, screen }: (typeof tabs)[number]) => {
    await expect(page.getByTestId(screen)).toBeVisible();
    await expect(page).toHaveURL(path);
    await expect(page.getByTestId(tab)).toHaveAttribute('aria-selected', 'true');
    for (const { tab: barItem } of tabs) {
        await expect(page.getByTestId(barItem)).toBeVisible();
    }
};

test('every tab bar item opens its screen at its URL with the bar shown', async ({ page }) => {
    await launchHome(page);

    for (const tab of tabs) {
        await page.getByTestId(tab.tab).click();
        await expectTabScreen(page, tab);
    }
});

for (const tab of tabs) {
    test(`a hard reload on ${tab.path} keeps the app screen and the tab bar`, async ({ page }) => {
        expect(spaRoutePatterns.some(pattern => pattern.test(tab.path))).toBe(true);

        await page.goto(tab.path);
        await expect(page.getByTestId(tab.screen)).toBeVisible();
        await page.reload();
        await expectTabScreen(page, tab);
    });
}

test('the arrow keys move focus along the tab bar and Enter opens the focused tab', async ({ page }) => {
    await launchHome(page);

    const playTab = page.getByTestId(MainTabLayoutSelectorsEnum.Play);
    const settingsTab = page.getByTestId(MainTabLayoutSelectorsEnum.Settings);

    await expect(page.getByRole('tablist')).toBeVisible();
    await playTab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId(MainTabLayoutSelectorsEnum.Daily)).toBeFocused();
    await page.keyboard.press('End');
    await expect(settingsTab).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(playTab).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(settingsTab).toBeFocused();
    await expect(page).toHaveURL('/play');

    await page.keyboard.press('Enter');
    await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();
    await expect(settingsTab).toHaveAttribute('aria-selected', 'true');
});
