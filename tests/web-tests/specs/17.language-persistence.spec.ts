import { expect, test } from '@playwright/test';
import {
    DailyTodaySummarySelectorsEnum,
    GameScreenSelectorsEnum,
    SettingsOptionSheetSelectorsEnum,
    SettingsScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { launchHome } from '../src/game/util/launch-home.util.ts';
import { startNewGame } from '../src/game/util/start-new-game.util.ts';

test('persists cold and loaded languages when reloading immediately after picker dismissal', async ({ page }) => {
    await page.goto('/settings');
    const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
    const sheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);
    await expect(settings).toBeVisible();

    for (let selection = 0; selection < 2; selection += 1) {
        const language = selection % 2 === 0 ? 'ar' : 'en';
        await settings.getByText(/^(?:Language|اللغة)$/u).click();
        await expect(sheet).toBeVisible();
        await sheet.getByTestId(`${SettingsOptionSheetSelectorsEnum.Option}.${language}`).click();
        await expect(sheet).not.toBeVisible();
        await page.waitForURL('/settings');
        await page.reload();
        await expect(settings).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        await expect(settings.getByText(language === 'ar' ? 'العربية' : 'English', { exact: true })).toBeVisible();
    }
});

test('writes dates with Latin digits in Bengali', async ({ page }) => {
    await page.goto('/settings');
    await page
        .getByTestId(SettingsScreenSelectorsEnum.Root)
        .getByText(/^Language$/u)
        .click();
    await page.getByTestId(`${SettingsOptionSheetSelectorsEnum.Option}.bn`).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await page.goto('/daily');
    const summary = page.getByTestId(DailyTodaySummarySelectorsEnum.Root);
    await expect(summary).toContainText(/\p{Script=Bengali}/u);
    await expect(summary).toContainText(/\d/u);
});

for (const dismiss of [false, true]) {
    test(`keeps settings after a pending save with dismissal ${dismiss}`, async ({ page }) => {
        await page.addInitScript(() => {
            window.Worker = class extends Worker {
                override postMessage(message: unknown) {
                    if (
                        Array.isArray(message) &&
                        typeof message[1] === 'string' &&
                        /^INSERT OR REPLACE INTO settings/iu.test(message[1]) &&
                        document.documentElement.dataset['settingsSavePending'] !== 'true'
                    ) {
                        document.documentElement.dataset['settingsSavePending'] = 'true';
                        window.addEventListener('release-settings-save', () => super.postMessage(message, []), { once: true });
                    } else {
                        super.postMessage(message, []);
                    }
                }
            };
        });
        await launchHome(page);
        await startNewGame(page);
        await page.getByTestId(GameScreenSelectorsEnum.SettingsButton).click();
        const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
        await expect(settings).toBeVisible();
        await page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption).click();
        const sheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);
        await sheet.getByText('Spacious', { exact: true }).click();
        await expect(page.locator('html')).toHaveAttribute('data-settings-save-pending', 'true');
        if (dismiss) {
            await page.keyboard.press('Escape');
            await expect(sheet).not.toBeVisible();
        } else {
            await sheet.getByText('Tight', { exact: true }).click();
        }
        await page.evaluate(() => window.dispatchEvent(new Event('release-settings-save')));
        await expect(sheet).not.toBeVisible();
        await expect(settings).toBeVisible();
        await expect(page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption)).toContainText('Spacious');
        await page.evaluate(
            () =>
                new Promise<void>(resolve => {
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            resolve();
                        });
                    });
                })
        );
        await expect(page).toHaveURL('/game-settings');
        await expect(page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption)).toContainText('Spacious');
    });
}
