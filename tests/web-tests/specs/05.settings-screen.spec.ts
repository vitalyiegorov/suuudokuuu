import { expect, test } from '@playwright/test';
import {
    HeaderBackButtonSelectorsEnum,
    HomeScreenSelectorsEnum,
    SettingsAppFooterSelectorsEnum,
    SettingsOptionSheetSelectorsEnum,
    SettingsScreenSelectorsEnum,
    SheetFrameSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { getVisibleByTestId } from '../src/browser/util/get-visible-by-test-id.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';

import type { Page } from '@playwright/test';

const backdropPosition = { x: 5, y: 5 };

const sheetDismissals = [
    { dismiss: (page: Page) => page.getByTestId(SheetFrameSelectorsEnum.CloseButton).click(), name: 'the close button' },
    { dismiss: (page: Page) => page.keyboard.press('Escape'), name: 'Escape' },
    { dismiss: (page: Page) => page.mouse.click(backdropPosition.x, backdropPosition.y), name: 'a click outside' }
];

test('navigates settings, changes cell spacing, and opens the privacy policy', async ({ page }) => {
    await launchHome(page);
    await page.getByText('Settings').click();
    await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();

    await expect(page.getByText('Game', { exact: true })).toBeVisible();
    await expect(page.getByText(/Language/u)).toBeVisible();
    await expect(page.getByText(/Number size/u)).toBeVisible();
    await expect(page.getByText(/Cell spacing/u)).toBeVisible();

    await page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption).click();
    const cellSpacingSheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);
    await expect(cellSpacingSheet).toBeVisible();

    await cellSpacingSheet.getByText('Spacious', { exact: true }).click();
    await expect(cellSpacingSheet).not.toBeVisible();

    await page.getByTestId(SettingsAppFooterSelectorsEnum.PrivacyPolicyLink).scrollIntoViewIfNeeded();
    await expect(page.getByTestId(SettingsAppFooterSelectorsEnum.ReportBugLink)).toBeVisible();
    await expect(page.getByTestId(SettingsAppFooterSelectorsEnum.PrivacyPolicyLink)).toBeVisible();

    await page.getByTestId(SettingsAppFooterSelectorsEnum.PrivacyPolicyLink).click();
    await expect(page).toHaveURL(/\/privacy-policy/u);

    await getVisibleByTestId(page, HeaderBackButtonSelectorsEnum.Root).click();
    await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();

    await page.getByText('Play', { exact: true }).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
});

for (const { dismiss, name } of sheetDismissals) {
    test(`${name} closes an option sheet and returns focus to the option`, async ({ page }) => {
        await page.goto('/settings');

        const option = page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption);
        const sheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);

        await option.focus();
        await page.keyboard.press('Enter');
        await expect(sheet).toBeVisible();

        await dismiss(page);
        await expect(sheet).not.toBeVisible();
        await expect(option).toBeFocused();
    });
}

for (const locale of ['en-US', 'ar']) {
    test.describe(`settings switches in ${locale}`, () => {
        test.use({ locale });

        test('move the knob to the other side and back', async ({ page }) => {
            await page.goto('/settings');

            const darkModeSwitch = page.getByTestId(SettingsScreenSelectorsEnum.DarkModeSwitch);
            const getKnobOffset = async () => {
                const [track, knob] = await Promise.all([darkModeSwitch.boundingBox(), darkModeSwitch.locator('div').last().boundingBox()]);

                return Math.round((knob?.x ?? 0) + (knob?.width ?? 0) / 2 - (track?.x ?? 0) - (track?.width ?? 0) / 2);
            };

            await expect(darkModeSwitch).toBeVisible();

            const initialOffset = await getKnobOffset();

            expect(initialOffset).not.toBe(0);

            await darkModeSwitch.click();
            await expect.poll(getKnobOffset).toBe(-initialOffset);
            await darkModeSwitch.click();
            await expect.poll(getKnobOffset).toBe(initialOffset);
        });
    });
}

test('the rating scale scrolls with the keyboard on a short screen', async ({ page }) => {
    await page.setViewportSize({ height: 480, width: 800 });
    await page.goto('/rating-explainer/5.2');

    const scale = page.getByRole('region', { name: 'The SE difficulty scale' });

    await expect(scale).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(scale).toBeFocused();
    await page.keyboard.press('PageDown');
    await expect.poll(() => scale.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
});
