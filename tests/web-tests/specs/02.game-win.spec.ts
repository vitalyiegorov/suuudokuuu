import { expect, test } from '@playwright/test';
import {
    ChallengeResultFooterSelectorsEnum,
    ChallengeResultScreenSelectorsEnum,
    HomeScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { launchHome } from '../src/game/util/launch-home.util.ts';
import { SharedLinksConstant } from '../src/share/constant/shared-links.constant.ts';
import { completeWinningSharedChallenge } from '../src/share/util/complete-winning-shared-challenge.util.ts';

test('wins a shared challenge and returns home from the result screen', async ({ page }) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, SharedLinksConstant.winningChallenge);

    await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.YourTimeValue)).toBeVisible();
    await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.OpponentTimeValue)).toBeVisible();
    await expect(page.getByText(/You beat your rival/u)).toBeVisible();
    await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.MarginValue)).toBeVisible();

    await page.getByTestId(ChallengeResultScreenSelectorsEnum.UkraineSupportCta).scrollIntoViewIfNeeded();
    await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.UkraineSupportCta)).toBeVisible();

    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
});

test('shows the rival rating inline on a rated challenge win', async ({ page }) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, SharedLinksConstant.ratedWinningChallenge);

    const resultScreen = page.getByTestId(ChallengeResultScreenSelectorsEnum.Root);
    await expect(resultScreen.getByTestId(ChallengeResultScreenSelectorsEnum.OutcomeValue)).toHaveText(/· \d+\.\d\+?/u);
});
