import { expect, test } from '@playwright/test';
import { ChallengeRaceHudSelectorsEnum, GameScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

import { getCellTestId } from '../src/game/util/get-cell-test-id.util.ts';
import { getValueButtonTestId } from '../src/game/util/get-value-button-test-id.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';
import { SharedLinksConstant } from '../src/share/constant/shared-links.constant.ts';
import { acceptSharedChallenge } from '../src/share/util/accept-shared-challenge.util.ts';
import { openSharedChallenge } from '../src/share/util/open-shared-challenge.util.ts';

import type { Locator, Page } from '@playwright/test';

const boardTopLeftCellY = 0;
const boardTopLeftCellX = 0;
const boardBottomRightCellY = 8;
const boardBottomRightCellX = 8;
const firstNumpadValue = 1;
const wideHudWidthRatio = 0.5;
const compactHudWidthRatio = 0.9;
const compactLayoutProjectName = 'mobile-chromium';

const getRequiredBoundingBox = async (locator: Locator) => {
    const box = await locator.boundingBox();
    if (box === null) {
        throw new Error('Locator has no bounding box');
    }

    return box;
};

const getRequiredViewportSize = (page: Page) => {
    const viewportSize = page.viewportSize();
    if (viewportSize === null) {
        throw new Error('Page has no viewport size');
    }

    return viewportSize;
};

test('positions the rival-race challenge HUD for the current layout', async ({ page }, testInfo) => {
    await launchHome(page);
    await openSharedChallenge(page, SharedLinksConstant.losingChallenge);
    await acceptSharedChallenge(page);

    const hud = page.getByTestId(ChallengeRaceHudSelectorsEnum.Root);
    await expect(hud).toBeVisible();

    const hudBox = await getRequiredBoundingBox(hud);
    const viewportSize = getRequiredViewportSize(page);
    const boardTopLeftBox = await getRequiredBoundingBox(page.getByTestId(getCellTestId(boardTopLeftCellY, boardTopLeftCellX)));

    const isCompactLayout = testInfo.project.name === compactLayoutProjectName;

    if (isCompactLayout) {
        expect(hudBox.y).toBeLessThan(boardTopLeftBox.y);
        expect(hudBox.width / viewportSize.width).toBeGreaterThan(compactHudWidthRatio);
    } else {
        const statusScoreBox = await getRequiredBoundingBox(page.getByTestId(GameScreenSelectorsEnum.Score));
        const boardBottomRightBox = await getRequiredBoundingBox(
            page.getByTestId(getCellTestId(boardBottomRightCellY, boardBottomRightCellX))
        );
        const numpadFirstButtonBox = await getRequiredBoundingBox(page.getByTestId(getValueButtonTestId(firstNumpadValue)));

        expect(hudBox.x).toBeGreaterThanOrEqual(boardBottomRightBox.x + boardBottomRightBox.width);
        expect(hudBox.y).toBeGreaterThanOrEqual(statusScoreBox.y + statusScoreBox.height);
        expect(hudBox.y + hudBox.height).toBeLessThanOrEqual(numpadFirstButtonBox.y);
        expect(hudBox.width / viewportSize.width).toBeLessThan(wideHudWidthRatio);
    }
});
