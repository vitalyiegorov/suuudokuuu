import { expect, test } from '@playwright/test';
import { ChallengeRaceBadgeSelectorsEnum, GameScreenSelectorsEnum, SharedScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { revealHintSharedPuzzleEncodedConstant } from '../src/constants/shared-challenge-links.constant.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';
import { openSharedPuzzle } from '../src/utils/open-shared-puzzle.util.ts';
import { cellTestId, valueButtonTestId } from '../src/utils/test-id.util.ts';

const gameScreenTimeoutMilliseconds = 15000;

test('shows the technique pill after a correct move in a normal run', async ({ page }) => {
    await launchHome(page);
    await openSharedPuzzle(page, revealHintSharedPuzzleEncodedConstant);
    await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();

    const gameScreen = page.getByTestId(GameScreenSelectorsEnum.Root);
    await expect(gameScreen).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
    await expect(gameScreen.getByTestId(ChallengeRaceBadgeSelectorsEnum.Root)).toHaveCount(0);

    await page.getByTestId(cellTestId(0, 1)).click();
    await page.getByTestId(valueButtonTestId(1)).click();

    await expect(gameScreen.getByTestId(ChallengeRaceBadgeSelectorsEnum.Root)).toBeVisible();
});
