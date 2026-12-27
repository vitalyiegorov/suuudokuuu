import { expect, test } from '@playwright/test';
import {
    ChallengeResultFooterSelectorsEnum,
    ChallengeResultScreenSelectorsEnum,
    HomeScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import {
    ratedWinningSharedChallengeEncodedConstant,
    winningSharedChallengeEncodedConstant
} from '../src/constants/shared-challenge-links.constant.ts';
import { completeWinningSharedChallenge } from '../src/utils/complete-winning-shared-challenge.util.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';

test('wins a shared challenge and returns home from the result screen', async ({ page }) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, winningSharedChallengeEncodedConstant);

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
    await completeWinningSharedChallenge(page, ratedWinningSharedChallengeEncodedConstant);

    const resultScreen = page.getByTestId(ChallengeResultScreenSelectorsEnum.Root);
    await expect(resultScreen.getByTestId(ChallengeResultScreenSelectorsEnum.OutcomeValue)).toHaveText(/· \d+\.\d\+?/u);
});
