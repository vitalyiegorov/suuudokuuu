import { expect } from '@playwright/test';
import { ChallengeAcceptScreenSelectorsEnum, GameScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { pushStackRoute } from '../../browser/util/push-stack-route.util.ts';

import type { Page } from '@playwright/test';

export const openSharedChallengeOverGame = async (page: Page, encodedChallenge: string): Promise<void> => {
    await pushStackRoute(page.getByTestId(GameScreenSelectorsEnum.Root), 'shared/[url]', { url: encodedChallenge });
    await expect(page.getByTestId(ChallengeAcceptScreenSelectorsEnum.Root)).toBeVisible();
};
