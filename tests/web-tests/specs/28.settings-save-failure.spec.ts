import { expect, test } from '@playwright/test';
import { SettingsOptionSheetSelectorsEnum, SettingsScreenSelectorsEnum, SheetFrameSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { rewriteDatabaseMessages } from '../src/browser/util/rewrite-database-messages.util.ts';

const settingOptions = [
    { current: 'English', other: 'Deutsch', title: 'Language' },
    { current: 'Standard', other: 'Large', title: 'Number size' },
    { current: 'Spacious', other: 'Tight', title: 'Cell spacing' },
    { current: 'Follow system', other: 'Always off', title: 'Animations' }
];

test('keeps the stored choice and explains it when a setting cannot be saved', async ({ page }) => {
    const dialogMessages: string[] = [];

    page.on('dialog', async dialog => {
        dialogMessages.push(dialog.message());
        await dialog.accept();
    });
    await rewriteDatabaseMessages(page, '^INSERT OR REPLACE INTO settings', 'INSERT OR REPLACE INTO missing_table');
    await page.goto('/settings');

    const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
    const sheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);

    for (const [index, { current, other, title }] of settingOptions.entries()) {
        const option = settings.getByRole('link', { name: title });

        await expect(option).toContainText(current);
        await option.click();
        await sheet.getByText(other, { exact: true }).click();
        await expect.poll(() => dialogMessages).toHaveLength(index * 2 + 1);
        await sheet.getByText(other, { exact: true }).click();
        await expect.poll(() => dialogMessages).toHaveLength(index * 2 + 2);
        await expect(sheet).toBeVisible();
        await page.getByTestId(SheetFrameSelectorsEnum.CloseButton).click();
        await expect(sheet).not.toBeVisible();
        await expect(option).toContainText(current);
    }

    expect(new Set(dialogMessages)).toEqual(new Set(['Settings\nYour change could not be saved. Please try again.']));
});
