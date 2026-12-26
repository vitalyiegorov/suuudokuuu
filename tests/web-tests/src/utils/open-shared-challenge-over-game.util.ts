import { expect } from '@playwright/test';
import { ChallengeAcceptScreenSelectorsEnum, GameScreenSelectors } from '@suuudokuuu/game-app/src/selectors';

import { pushStackRoute } from './push-stack-route.util.ts';

import type { Page } from '@playwright/test';

export const openSharedChallengeOverGame = async (page: Page, encodedChallenge: string): Promise<void> => {
    await pushStackRoute(page.getByTestId(GameScreenSelectors.Root), 'shared/[url]', { url: encodedChallenge });
    await expect(page.getByTestId(ChallengeAcceptScreenSelectorsEnum.Root)).toBeVisible();
};
