import { expect, test } from '@playwright/test';
import {
    ChallengeResultFooterSelectorsEnum,
    CompletedGameItemSelectorsEnum,
    HistoryDifficultySelectorsEnum,
    HomeScreenSelectorsEnum,
    SettingsScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { winningSharedChallengeEncodedConstant } from '../src/constants/shared-challenge-links.constant.ts';
import { completeWinningSharedChallenge } from '../src/utils/complete-winning-shared-challenge.util.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';

import type { Page } from '@playwright/test';

const openSettings = async (page: Page) => {
    await page.getByText('Settings').click();
    await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();
};

test('exports progress to a file and restores it in a fresh browser', async ({ browser, page }, testInfo) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, winningSharedChallengeEncodedConstant);
    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await openSettings(page);

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId(SettingsScreenSelectorsEnum.ExportBackupButton).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^suuudokuuu-backup-\d{4}-\d{2}-\d{2}\.json$/u);
    const backupPath = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(backupPath);

    const freshContext = await browser.newContext();
    const freshPage = await freshContext.newPage();
    const dialogMessages: string[] = [];
    freshPage.on('dialog', async dialog => {
        dialogMessages.push(dialog.message());
        await dialog.accept();
    });

    await launchHome(freshPage);
    await openSettings(freshPage);
    const fileChooserPromise = freshPage.waitForEvent('filechooser');
    await freshPage.getByTestId(SettingsScreenSelectorsEnum.ImportBackupButton).click();
    await (await fileChooserPromise).setFiles(backupPath);
    await expect
        .poll(() => dialogMessages)
        .toEqual([expect.stringMatching(/^Import backup\?/u), expect.stringMatching(/^Backup imported/u)]);

    await freshPage.getByText('Stats').click();
    await freshPage.getByTestId(`${HistoryDifficultySelectorsEnum.Card}.Newbie`).click();
    await expect(freshPage.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton)).toBeVisible();

    await freshContext.close();
});
