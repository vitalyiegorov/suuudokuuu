import { expect, test } from '@playwright/test';
import {
    ChallengeResultFooterSelectorsEnum,
    ChallengeResultScreenSelectorsEnum,
    CompletedGameItemSelectorsEnum,
    CompletedGameTechniqueSummarySelectorsEnum,
    HistoryDifficultySelectorsEnum,
    HistoryGamesScreenSelectorsEnum,
    HomeScreenSelectorsEnum,
    ReplayControlsSelectorsEnum,
    ReplayScrubberSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import { winningSharedChallengeEncodedConstant } from '../src/constants/shared-challenge-links.constant.ts';
import { acceptSharedChallenge } from '../src/utils/accept-shared-challenge.util.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';
import { openSharedChallengeOverGame } from '../src/utils/open-shared-challenge-over-game.util.ts';
import { startNewGame } from '../src/utils/start-new-game.util.ts';
import { cellTestId, valueButtonTestId } from '../src/utils/test-id.util.ts';

test('records a challenge accepted over a live game once, with its techniques and a working replay', async ({ page }) => {
    await launchHome(page);
    await startNewGame(page);
    await openSharedChallengeOverGame(page, winningSharedChallengeEncodedConstant);
    await acceptSharedChallenge(page);

    await page.getByTestId(cellTestId(6, 0)).click();
    await page.getByTestId(valueButtonTestId(2)).click();
    await expect(page.getByTestId(ChallengeResultScreenSelectorsEnum.Root)).toBeVisible();

    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).scrollIntoViewIfNeeded();
    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();

    await page.getByText('Stats').click();
    await page.getByTestId(`${HistoryDifficultySelectorsEnum.Card}.Newbie`).click();
    await expect(page.getByTestId(HistoryGamesScreenSelectorsEnum.Root)).toBeVisible();
    await expect(page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton)).toHaveCount(1);
    await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.Root)).toBeVisible();

    await page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton).click();
    await expect(page.getByTestId(ReplayControlsSelectorsEnum.Root)).toBeVisible();
    await page.getByTestId(ReplayControlsSelectorsEnum.NextButton).click();
    await expect(page.getByTestId(ReplayScrubberSelectorsEnum.Root)).toHaveAttribute('aria-valuemax', '1');
    await expect(page.getByTestId(ReplayScrubberSelectorsEnum.Root)).toHaveAttribute('aria-valuenow', '1');
});
