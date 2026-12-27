import { expect, test } from '@playwright/test';
import {
    ChallengeResultFooterSelectorsEnum,
    CompletedGameItemSelectorsEnum,
    GameScreenSelectorsEnum,
    HistoryDifficultySelectorsEnum,
    HomeScreenSelectorsEnum,
    SettingsOptionSheetSelectorsEnum,
    SettingsScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { winningSharedChallengeEncodedConstant } from '../src/constants/shared-challenge-links.constant.ts';
import { completeWinningSharedChallenge } from '../src/utils/complete-winning-shared-challenge.util.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';
import { rewriteDatabaseMessages } from '../src/utils/rewrite-database-messages.util.ts';
import { startNewGame } from '../src/utils/start-new-game.util.ts';

const bootTimeoutMilliseconds = 20000;

for (const browserApi of ['storage', 'locks'] as const) {
    test(`bounds stalled ${browserApi} startup`, async ({ page }) => {
        await page.addInitScript(api => {
            const target = api === 'storage' ? window.navigator.storage : window.navigator.locks;
            const method = api === 'storage' ? 'getDirectory' : 'request';

            Object.defineProperty(target, method, { value: () => Promise.withResolvers<unknown>().promise });
        }, browserApi);
        await page.goto('/play');
        await expect(page.getByRole('alert')).toHaveText('Unable to load your game', { timeout: bootTimeoutMilliseconds });
    });
}

test('keeps one owner and preserves settings, the current game and history across tab changes', async ({ context, page }) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, winningSharedChallengeEncodedConstant);
    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await startNewGame(page);
    const savedGrid = await page.getByTestId(/^CellSelectors\.Cell\./u).allTextContents();

    const secondPage = await context.newPage();
    await secondPage.goto('/play');
    await expect(secondPage.getByRole('alert')).toContainText('another tab');
    await secondPage.getByRole('button', { name: 'Try again' }).click();
    await expect(secondPage.getByRole('alert')).toContainText('another tab');
    await expect(secondPage.getByTestId(GameScreenSelectorsEnum.Root)).toHaveCount(0);

    await page.getByTestId(GameScreenSelectorsEnum.SettingsButton).click();
    await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();
    await page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption).click();
    await page.getByTestId(SettingsOptionSheetSelectorsEnum.Root).getByText('Spacious', { exact: true }).click();
    await expect(page.getByTestId(SettingsOptionSheetSelectorsEnum.Root)).not.toBeVisible();
    await page.goto('/play');
    await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
    await page.close();

    await secondPage.getByRole('button', { name: 'Try again' }).click();
    await expect(secondPage.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
    await secondPage.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
    await expect(secondPage.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
    expect(await secondPage.getByTestId(/^CellSelectors\.Cell\./u).allTextContents()).toEqual(savedGrid);
    await secondPage.getByTestId(GameScreenSelectorsEnum.SettingsButton).click();
    await expect(secondPage.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption)).toContainText('Spacious');
    await secondPage.goto('/play');
    await expect(secondPage.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await secondPage.getByText('Stats', { exact: true }).click();
    await secondPage.getByTestId(`${HistoryDifficultySelectorsEnum.Card}.Newbie`).click();
    await expect(secondPage.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton)).toBeVisible();

    const returningPage = await context.newPage();
    await returningPage.goto('/play');
    await expect(returningPage.getByRole('alert')).toContainText('another tab');
    await secondPage.close();
    await returningPage.getByRole('button', { name: 'Try again' }).click();
    await expect(returningPage.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
    await returningPage.reload();
    await returningPage.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
    await expect(returningPage.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
    expect(await returningPage.getByTestId(/^CellSelectors\.Cell\./u).allTextContents()).toEqual(savedGrid);
});

test('surfaces a worker that exits before ready and retries with a fresh runtime', async ({ context, page }) => {
    await page.route('**/sqlite-opfs-*.js', route => route.fulfill({ contentType: 'application/javascript', body: 'self.close();' }));
    await page.goto('/play');
    await expect(page.getByRole('alert')).toHaveText('Unable to load your game', { timeout: bootTimeoutMilliseconds });
    const recoveryPage = await context.newPage();
    await launchHome(recoveryPage);
    await recoveryPage.close();
    await page.unroute('**/sqlite-opfs-*.js');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
});

test.describe('localized contention', () => {
    test.use({ locale: 'uk-UA' });

    test('explains the blocked tab in the browser language', async ({ context, page }) => {
        await launchHome(page);
        const secondPage = await context.newPage();
        await secondPage.goto('/play');
        await expect(secondPage.getByRole('alert')).toContainText('Suuudokuuu відкрито в іншій вкладці.');
        await expect(secondPage.getByRole('button', { name: 'Спробувати ще раз' })).toBeVisible();
    });
});

test('keeps the saved language when only the current run fails to load', async ({ page }) => {
    await page.goto('/settings');
    const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
    await expect(settings).toBeVisible();
    await settings.getByText('Language', { exact: true }).click();
    await page.getByTestId(`${SettingsOptionSheetSelectorsEnum.Option}.uk`).click();
    await expect(page.getByTestId(SettingsOptionSheetSelectorsEnum.Root)).not.toBeVisible();
    await rewriteDatabaseMessages(page, '^SELECT \\* FROM current_run', 'SELECT * FROM missing_current_run');
    await page.reload();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Спробувати ще раз' })).toBeVisible();
});
