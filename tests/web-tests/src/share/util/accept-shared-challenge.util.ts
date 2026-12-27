import { expect } from "@playwright/test";
import {
  ChallengeAcceptScreenSelectorsEnum,
  GameScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import type { Page } from "@playwright/test";

const gameScreenTimeoutMilliseconds = 10000;

export const acceptSharedChallenge = async (page: Page): Promise<void> => {
  await page.getByTestId(ChallengeAcceptScreenSelectorsEnum.AcceptButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });
};
