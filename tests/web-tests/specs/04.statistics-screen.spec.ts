import { expect, test } from '@playwright/test';
import {
    ChallengeResultFooterSelectorsEnum,
    CompletedGameItemSelectorsEnum,
    CompletedGameTechniqueSummarySelectorsEnum,
    HeaderBackButtonSelectorsEnum,
    HistoryDifficultySelectorsEnum,
    HistoryGamesScreenSelectorsEnum,
    HistoryGamesSummaryBandSelectorsEnum,
    HistoryScreenSelectorsEnum,
    HistorySolverProfileSelectorsEnum,
    HistoryTechniquesSelectorsEnum,
    HomeScreenSelectorsEnum,
    ReplayActionsSelectorsEnum,
    ReplayControlsSelectorsEnum,
    ReplayHeaderSelectorsEnum,
    ReplayScrubberSelectorsEnum,
    ReplayShareActionSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import {
    ratedWinningSharedChallengeEncodedConstant,
    winningSharedChallengeEncodedConstant
} from '../src/constants/shared-challenge-links.constant.ts';
import { completeWinningSharedChallenge } from '../src/utils/complete-winning-shared-challenge.util.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';
import { getVisibleByTestId } from '../src/utils/visible-locator.util.ts';

const newbieDifficultyCardTestId = `${HistoryDifficultySelectorsEnum.Card}.Newbie`;
const noRatingSuffixPattern = /^[^·]*$/u;

test('reviews and replays a completed game from statistics', async ({ page }) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, winningSharedChallengeEncodedConstant);

    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).scrollIntoViewIfNeeded();
    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();

    await page.getByText('Stats').click();
    const historyScreen = page.getByTestId(HistoryScreenSelectorsEnum.Root);
    await expect(historyScreen).toBeVisible();
    await expect(historyScreen.getByText('Newbie', { exact: true })).toBeVisible();

    await page.getByTestId(newbieDifficultyCardTestId).click();
    const historyGamesScreen = page.getByTestId(HistoryGamesScreenSelectorsEnum.Root);
    await expect(historyGamesScreen).toBeVisible();
    await expect(historyGamesScreen.getByTestId(HistoryGamesSummaryBandSelectorsEnum.Root)).toBeVisible();
    await expect(page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton)).toBeVisible();
    await expect(historyGamesScreen.getByText('Score', { exact: true })).toBeVisible();
    await expect(historyGamesScreen.getByText('Time', { exact: true })).toBeVisible();
    await expect(historyGamesScreen.getByText('Mistakes', { exact: true })).toBeVisible();
    await expect(historyGamesScreen.getByTestId(CompletedGameItemSelectorsEnum.DifficultyValue)).toHaveText(noRatingSuffixPattern);
    await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.Root)).toBeVisible();

    await page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton).click();
    await expect(page.getByTestId(ReplayControlsSelectorsEnum.Root)).toBeVisible();
    await expect(page.getByTestId(ReplayHeaderSelectorsEnum.Level)).toHaveText(noRatingSuffixPattern);

    await page.getByTestId(ReplayControlsSelectorsEnum.NextButton).click();
    await page.getByTestId(ReplayControlsSelectorsEnum.PreviousButton).click();

    const scrubber = page.getByTestId(ReplayScrubberSelectorsEnum.Root);
    await expect(scrubber).toHaveAttribute('aria-valuenow', '0');

    const scrubberBox = await scrubber.boundingBox();
    if (scrubberBox === null) {
        throw new Error('Replay scrubber has no bounding box');
    }

    await scrubber.click({ position: { x: scrubberBox.width - 1, y: scrubberBox.height / 2 } });
    await expect(scrubber).toHaveAttribute('aria-valuenow', '1');

    await page.mouse.move(scrubberBox.x + scrubberBox.width - 1, scrubberBox.y + scrubberBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(scrubberBox.x + 1, scrubberBox.y + scrubberBox.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect(scrubber).toHaveAttribute('aria-valuenow', '0');

    await expect(page.getByTestId(ReplayShareActionSelectorsEnum.Button)).toBeVisible();

    await page.getByTestId(ReplayActionsSelectorsEnum.BackButton).click();
    await expect(page.getByTestId(HistoryGamesScreenSelectorsEnum.Root)).toBeVisible();

    await getVisibleByTestId(page, HeaderBackButtonSelectorsEnum.Root).click();
    await expect(page.getByTestId(HistoryScreenSelectorsEnum.Root)).toBeVisible();

    await page.getByText('Play', { exact: true }).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
});

test('shows the hardest-solve hero, SE spectrum, and best-technique arsenal for a rated completed game', async ({ page }) => {
    await launchHome(page);
    await completeWinningSharedChallenge(page, ratedWinningSharedChallengeEncodedConstant);

    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).scrollIntoViewIfNeeded();
    await page.getByTestId(ChallengeResultFooterSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();

    await page.getByText('Stats').click();
    const historyScreen = page.getByTestId(HistoryScreenSelectorsEnum.Root);
    await expect(historyScreen).toBeVisible();

    const solverProfile = historyScreen.getByTestId(HistorySolverProfileSelectorsEnum.Root);
    await expect(solverProfile).toBeVisible();
    await expect(solverProfile.getByText('Hardest solve', { exact: true })).toBeVisible();
    await expect(solverProfile.getByTestId(HistorySolverProfileSelectorsEnum.Spectrum)).toBeVisible();

    const techniquesSection = historyScreen.getByTestId(HistoryTechniquesSelectorsEnum.Root);
    await expect(techniquesSection).toBeVisible();
    await expect(techniquesSection.getByTestId(HistoryTechniquesSelectorsEnum.BestTechnique)).toContainText('Best technique');

    await page.getByTestId(newbieDifficultyCardTestId).click();
    const historyGamesScreen = page.getByTestId(HistoryGamesScreenSelectorsEnum.Root);
    await expect(historyGamesScreen).toBeVisible();
    await expect(historyGamesScreen.getByTestId(CompletedGameItemSelectorsEnum.DifficultyValue)).not.toHaveText(noRatingSuffixPattern);
});
