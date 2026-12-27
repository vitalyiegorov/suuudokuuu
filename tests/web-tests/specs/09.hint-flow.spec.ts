import { expect, test } from '@playwright/test';
import {
    CompletedGameItemSelectorsEnum,
    CompletedGameTechniqueSummarySelectorsEnum,
    FieldWitnessOverlaySelectorsEnum,
    GameScreenSelectorsEnum,
    HintButtonSelectorsEnum,
    HintPanelSelectorsEnum,
    HintStepNarrationSelectorsEnum,
    HistoryDifficultySelectorsEnum,
    HistoryGamesScreenSelectorsEnum,
    HomeScreenSelectorsEnum,
    ImportScreenSelectorsEnum,
    PauseScreenSelectorsEnum,
    ReplayControlsSelectorsEnum,
    ReplayTechniqueSelectorsEnum,
    SharedScreenSelectorsEnum,
    WinnerScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';

import {
    aicDetourHintSharedPuzzleEncodedConstant,
    eliminationHintSharedPuzzleEncodedConstant,
    hardcoreHintSharedPuzzleEncodedConstant,
    pointingPairHintSharedPuzzleEncodedConstant,
    revealHintSharedPuzzleEncodedConstant
} from '../src/constants/shared-challenge-links.constant.ts';
import { bringAppToForeground } from '../src/utils/bring-app-to-foreground.util.ts';
import { launchHome } from '../src/utils/launch-home.util.ts';
import { openSharedPuzzle } from '../src/utils/open-shared-puzzle.util.ts';
import { sendAppToBackground } from '../src/utils/send-app-to-background.util.ts';
import { startNewGame } from '../src/utils/start-new-game.util.ts';
import { cellTestId, valueButtonTestId } from '../src/utils/test-id.util.ts';

import type { Page } from '@playwright/test';

const mobileViewportWidth = 390;
const desktopViewportWidth = 1280;
const viewportHeight = 844;
const landscapeViewportWidth = 844;
const landscapeViewportHeight = 390;
const minimumNarrationViewportHeight = 44;
const panelHorizontalGap = 12;
const panelBottomGap = 24;
const mobileBottomInset = 34;
const walkthroughFirstPage = 3;
const longNishioHintIndex = 11;
const eliminationForcingHintIndex = 5;
const eliminationStreakLimit = 6;
const maxPatternCellCount = 12;

const revealPuzzle = '8..........36......7..9.2...5...7.......457.....1...3...1....68..85...1..9....4..';
const revealPuzzleSolution = '812753649943682175675491283154237896369845721287169534521974368438526917796318452';
const revealedCellIndex = 69;
const fieldSize = 9;

const hintEntranceSettleMilliseconds = 1000;
const smallPhoneViewportWidth = 375;
const smallPhoneViewportHeight = 667;
const nakedPairPuzzle = '003020000020380740040000230007000920052830100001002050390015002274968010510203090';
const nakedPairHintPages: readonly (readonly [string, string])[] = [
    ['Відкрита пара', 'Подивіться на рядок 1: 2 клітинки там можуть містити лише ті самі 2 цифри.'],
    ['Відкрита пара', 'Цифри 6 і 8 мають стояти в клітинках r1c2 і r1c8: ці клітинки можуть містити лише 6 або 8.'],
    ['Відкрита пара', 'Тож цифри 6 і 8 не можуть стояти більше ніде в рядку 1.'],
    ['Відкритий одинак', 'Для клітинки r1c7 лишається тільки 5, бо 6 і 8 вже вибули.']
];

const gameScreenTimeoutMilliseconds = 15000;
const winnerScreenTimeoutMilliseconds = 30000;
const longHintTimeoutMilliseconds = 120000;

const readPageCount = async (page: Page): Promise<number> =>
    Number(
        /of (?<count>\d+)$/u.exec((await page.getByTestId(HintPanelSelectorsEnum.Progress).getAttribute('aria-label')) ?? '')?.groups?.[
            'count'
        ]
    );

const revealHintWalkthrough = async (page: Page): Promise<void> => {
    const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);

    await next.click();
    await next.click();
    await expect(page.getByTestId(HintPanelSelectorsEnum.Progress)).toHaveAttribute(
        'aria-label',
        new RegExp(`^Step ${walkthroughFirstPage} of `, 'u')
    );
};

const applyHintEarly = async (page: Page): Promise<void> => {
    const showAnswer = page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON);
    const apply = page.getByTestId(HintPanelSelectorsEnum.ApplyButton);

    if ((await showAnswer.count()) > 0) {
        await showAnswer.click();
    }

    const isPlacement = (await apply.count()) > 0;
    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);

    await apply.or(page.getByTestId(HintPanelSelectorsEnum.ContinueButton)).click();

    if (isPlacement) {
        await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).not.toBeVisible();
    } else {
        await expect
            .poll(() =>
                progress.evaluateAll(elements =>
                    elements.every(element => /^Step 1 of \d+$/u.test(element.getAttribute('aria-label') ?? ''))
                )
            )
            .toBe(true);
    }
};

const openHintAfter = async (page: Page, appliedHintCount: number): Promise<void> => {
    for (let hintIndex = 0; hintIndex <= appliedHintCount; hintIndex += 1) {
        if ((await page.getByTestId(HintPanelSelectorsEnum.Root).count()) === 0) {
            await page.getByTestId(HintButtonSelectorsEnum.Root).click();
            await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).toBeVisible();
        }

        if (hintIndex < appliedHintCount) {
            if ((await page.getByTestId(HintPanelSelectorsEnum.NextButton).count()) > 0) {
                await revealHintWalkthrough(page);
            }

            await applyHintEarly(page);
        }
    }
};

const readBoardBounds = async (page: Page): Promise<readonly (number | undefined)[]> => {
    const firstCell = await page.getByTestId(cellTestId(0, 0)).boundingBox();
    const lastCell = await page.getByTestId(cellTestId(8, 8)).boundingBox();

    return [firstCell?.x, firstCell?.y, lastCell?.x, lastCell?.y, lastCell?.width, lastCell?.height];
};

const expectHintReplacesControls = async (page: Page, boardBounds: readonly (number | undefined)[]): Promise<void> => {
    expect(await readBoardBounds(page)).toEqual(boardBounds);
    expect(
        await page.getByTestId(HintButtonSelectorsEnum.Root).evaluate(element => {
            const bounds = element.getBoundingClientRect();

            return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
        })
    ).toBe(false);
};

const readCellAttributes = async (page: Page, attribute: 'aria-label' | 'background'): Promise<Map<string, string | null>> =>
    new Map(
        await page
            .getByTestId(/^CellSelectors\.Cell\./u)
            .evaluateAll(
                (elements, attributeName) =>
                    elements.map((element): readonly [string, string | null] => [
                        element.getAttribute('data-testid') ?? '',
                        attributeName === 'background'
                            ? getComputedStyle(element.firstElementChild ?? element).backgroundColor
                            : element.getAttribute(attributeName)
                    ]),
                attribute
            )
    );

const readCellLabels = async (page: Page): Promise<Map<string, string | null>> =>
    new Map(
        [...(await readCellAttributes(page, 'aria-label'))].map(([cellTestIdentifier, label]) => [
            cellTestIdentifier,
            label?.replace(/, notes .+$/u, '') ?? null
        ])
    );

const findChangedCellLabels = async (page: Page, labelsBefore: Map<string, string | null>): Promise<string[]> => {
    const labelsAfter = await readCellLabels(page);

    return [...labelsAfter]
        .filter(([cellTestIdentifier, label]) => labelsBefore.get(cellTestIdentifier) !== label)
        .map(([, label]) => label ?? '');
};

const countTintedCells = async (page: Page, backgroundsBefore: Map<string, string | null>): Promise<number> =>
    [...(await readCellAttributes(page, 'background'))].filter(
        ([cellTestIdentifier, background]) => backgroundsBefore.get(cellTestIdentifier) !== background
    ).length;

const isNarrationEndVisible = async (page: Page): Promise<boolean> =>
    page.getByTestId(HintStepNarrationSelectorsEnum.Narration).evaluate((element, scrollTestId) => {
        const scrollElement = element.closest(`[data-testid="${scrollTestId}"]`);

        if (scrollElement === null) {
            return false;
        }

        scrollElement.scrollTop = scrollElement.scrollHeight;

        const scrollBounds = scrollElement.getBoundingClientRect();

        return element.getBoundingClientRect().bottom <= scrollBounds.bottom + 1 && scrollBounds.bottom <= window.innerHeight;
    }, HintStepNarrationSelectorsEnum.NARRATION_SCROLL);

const openSharedHintPuzzle = async (page: Page, encodedPuzzle: string): Promise<void> => {
    await launchHome(page);
    await openSharedPuzzle(page, encodedPuzzle);
    await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
};

test('walks a hint from activation through the stepper, applying and a later dismiss', async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await launchHome(page);
    await startNewGame(page);

    const hintPanel = page.getByTestId(HintPanelSelectorsEnum.Root);
    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);
    const back = page.getByTestId(HintPanelSelectorsEnum.BackButton);
    const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);
    const narration = page.getByTestId(HintStepNarrationSelectorsEnum.Narration);
    const boardBounds = await readBoardBounds(page);
    const backgroundsBefore = await readCellAttributes(page, 'background');

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();

    await expect(hintPanel).toBeVisible();
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Technique)).toHaveText(/.+/u);
    await expect(narration).toHaveText(/^Look (?:at (?:row|column|box) \d+|around cell r\dc\d|at the highlighted cells)(?:: .+)?\.$/u);
    await expect(narration).toHaveAttribute('aria-live', 'polite');
    await expect(progress).toHaveAttribute('aria-label', /^Step 1 of \d+$/u);
    await expect(back).toBeDisabled();
    expect(await countTintedCells(page, backgroundsBefore)).toBeGreaterThan(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveCount(0);
    await expectHintReplacesControls(page, boardBounds);
    await page.screenshot({ scale: 'css', path: testInfo.outputPath('hint-level-1-technique.png'), fullPage: true });

    await next.click();
    await expect(narration).not.toHaveText(/^Look /u);
    await expect(narration).toHaveText(/[1-9]/u);
    expect(await narration.textContent()).not.toContain(await page.getByTestId(HintStepNarrationSelectorsEnum.Technique).textContent());
    await expect(progress).toHaveAttribute('aria-label', /^Step 2 of \d+$/u);
    await expect(back).toBeEnabled();
    await back.click();
    await expect(progress).toHaveAttribute('aria-label', /^Step 1 of \d+$/u);
    await next.click();
    await expectHintReplacesControls(page, boardBounds);
    await page.screenshot({ scale: 'css', path: testInfo.outputPath('hint-level-2-pattern.png'), fullPage: true });

    await next.click();
    await expect(progress).toHaveAttribute('aria-label', /^Step 3 of \d+$/u);
    await expectHintReplacesControls(page, boardBounds);

    const labelsBefore = await readCellLabels(page);
    const pageCount = await readPageCount(page);

    for (let pageNumber = walkthroughFirstPage; pageNumber < pageCount; pageNumber += 1) {
        await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Value)).toHaveCount(0);
        await next.click();
        await expect(progress).toHaveAttribute('aria-label', `Step ${pageNumber + 1} of ${pageCount}`);
    }

    await expect(next).toHaveCount(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON)).toHaveCount(0);

    const hintedDigit = await page.getByTestId(HintStepNarrationSelectorsEnum.Value).textContent();

    expect(hintedDigit).toMatch(/^[1-9]$/u);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveText(`Place ${hintedDigit ?? ''}`);
    await page.screenshot({ scale: 'css', path: testInfo.outputPath('hint-level-4-placement.png'), fullPage: true });

    await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
    await expect(hintPanel).not.toBeVisible();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();

    const placedCellLabelPattern = new RegExp(`^Row \\d+, column \\d+, ${hintedDigit ?? ''}$`, 'u');
    const placedLabels = (await findChangedCellLabels(page, labelsBefore)).filter(label => placedCellLabelPattern.test(label));

    expect(placedLabels).toHaveLength(1);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await expect(hintPanel).toBeVisible();

    await page.getByTestId(HintPanelSelectorsEnum.DismissButton).click();
    await expect(hintPanel).not.toBeVisible();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
});

test('chains a pointing pair into the hidden single it enables and places the digit on the last page', async ({ page }) => {
    await openSharedHintPuzzle(page, pointingPairHintSharedPuzzleEncodedConstant);

    const hintPanel = page.getByTestId(HintPanelSelectorsEnum.Root);
    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);
    const technique = page.getByTestId(HintStepNarrationSelectorsEnum.Technique);
    const value = page.getByTestId(HintStepNarrationSelectorsEnum.Value);
    const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN)).toHaveText('→ Hidden Single');
    await next.click();
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Narration)).toHaveText(
        'In box 6, 4 fits only in the highlighted cells, and they all lie in column 7.'
    );
    await expect(technique).toHaveText('Pointing Pair');
    await next.click();

    await expect(progress).toHaveAttribute('aria-label', 'Step 3 of 4');
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Narration)).toHaveText(
        /^Each marked cell sees all the highlighted cells, so r\dc7 cannot be 4(?:; r\dc7 cannot be 4)*\.$/u
    );
    await expect(technique).toHaveText('Pointing Pair');
    await expect(value).toHaveCount(0);

    await next.click();
    await expect(progress).toHaveAttribute('aria-label', 'Step 4 of 4');
    await expect(technique).toHaveText('Hidden Single');
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Narration)).toHaveText(
        /^In (?:row|column|box) \d, 4 fits only in the marked cell\.$/u
    );
    await expect(value).toHaveText('4');
    await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
    await expect(hintPanel).not.toBeVisible();
    await expect(page.getByTestId(cellTestId(2, 1))).toHaveAttribute('aria-label', 'Row 3, column 2, 4');

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await revealHintWalkthrough(page);
    await expect(progress).toHaveAttribute('aria-label', 'Step 3 of 4');
    await expect(technique).toHaveText('Hidden Single');
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN)).toHaveCount(0);
    await next.click();
    await expect(value).toHaveText('8');
});

test('shows a solution reveal as one page with the digit and its placement', async ({ page }, testInfo) => {
    await openSharedHintPuzzle(page, revealHintSharedPuzzleEncodedConstant);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();

    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Technique)).toHaveText('Reveal');
    await expect(page.getByTestId(HintPanelSelectorsEnum.Progress)).toHaveCount(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.NextButton)).toHaveCount(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON)).toHaveCount(0);
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Value)).toHaveText('9');
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveText('Place 9');
    await page.screenshot({ scale: 'css', path: testInfo.outputPath('hint-reveal.png'), fullPage: true });

    await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
    await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).not.toBeVisible();
    await expect(page.getByTestId(cellTestId(7, 6))).toHaveAttribute('aria-label', 'Row 8, column 7, 9');
});

test('replays a reveal hint as a badged Guess and counts it on the history card', async ({ page }) => {
    test.setTimeout(longHintTimeoutMilliseconds);
    await openSharedHintPuzzle(page, revealHintSharedPuzzleEncodedConstant);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
    await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).not.toBeVisible();

    for (let cellIndex = 0; cellIndex < revealPuzzle.length; cellIndex += 1) {
        if (revealPuzzle.charAt(cellIndex) === '.' && cellIndex !== revealedCellIndex) {
            await page.getByTestId(cellTestId(Math.floor(cellIndex / fieldSize), cellIndex % fieldSize)).click();
            await page.getByTestId(valueButtonTestId(Number(revealPuzzleSolution.charAt(cellIndex)))).click();
        }
    }

    await expect(page.getByTestId(WinnerScreenSelectorsEnum.Root)).toBeVisible({ timeout: winnerScreenTimeoutMilliseconds });
    await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.Root)).toBeVisible();
    await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.HintSummary)).toHaveText('1 reveal');
    await expect(page.getByText(/^Solved with hints/u)).toBeVisible();
    await expect(page.getByText('New personal best')).toHaveCount(0);
    await page.getByTestId(WinnerScreenSelectorsEnum.HomeButton).click();
    await expect(page.getByTestId(HomeScreenSelectorsEnum.Root)).toBeVisible();
    await page.getByText('Stats').click();
    await page.getByTestId(`${HistoryDifficultySelectorsEnum.Card}.Medium`).click();
    await expect(page.getByTestId(HistoryGamesScreenSelectorsEnum.Root)).toBeVisible();
    await expect(page.getByTestId(CompletedGameTechniqueSummarySelectorsEnum.HintSummary)).toHaveText('1 reveal');

    await page.getByTestId(CompletedGameItemSelectorsEnum.ReplayButton).click();
    await page.getByTestId(ReplayControlsSelectorsEnum.NextButton).click();
    await expect(page.getByTestId(ReplayTechniqueSelectorsEnum.Technique)).toHaveText('Guess 9');
    await expect(page.getByTestId(ReplayTechniqueSelectorsEnum.HintBadge)).toHaveText('via hint');

    await page.getByTestId(ReplayControlsSelectorsEnum.NextButton).click();
    await expect(page.getByTestId(ReplayTechniqueSelectorsEnum.Technique)).toBeVisible();
    await expect(page.getByTestId(ReplayTechniqueSelectorsEnum.HintBadge)).toHaveCount(0);
});

test('starts a fresh hint at level one after continuing an elimination', async ({ page }) => {
    await openSharedHintPuzzle(page, eliminationHintSharedPuzzleEncodedConstant);

    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await revealHintWalkthrough(page);
    await expect(progress).toHaveAttribute('aria-label', 'Step 3 of 3');
    await expect(page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON)).toHaveCount(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ContinueButton)).toHaveText('Apply & next');
    await page.getByTestId(HintPanelSelectorsEnum.ContinueButton).click();

    await expect(progress).toHaveAttribute('aria-label', /^Step 1 of \d+$/u);
    await expect(page.getByTestId(HintPanelSelectorsEnum.BackButton)).toBeDisabled();
});

test('walks a long Nishio hint link by link under the header of the technique each page teaches', async ({ page }, testInfo) => {
    test.setTimeout(longHintTimeoutMilliseconds);
    await page.setViewportSize({ width: 360, height: 640 });
    await openSharedHintPuzzle(page, eliminationHintSharedPuzzleEncodedConstant);

    const apply = page.getByTestId(HintPanelSelectorsEnum.ApplyButton);
    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);
    const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);
    const back = page.getByTestId(HintPanelSelectorsEnum.BackButton);
    const technique = page.getByTestId(HintStepNarrationSelectorsEnum.Technique);
    const narration = page.getByTestId(HintStepNarrationSelectorsEnum.Narration);
    const narrationScroll = page.getByTestId(HintStepNarrationSelectorsEnum.NARRATION_SCROLL);

    await openHintAfter(page, longNishioHintIndex);

    const labelsBefore = await readCellLabels(page);

    await revealHintWalkthrough(page);

    const pageCount = await readPageCount(page);

    expect(pageCount).toBeGreaterThan(8);
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN)).toHaveText('→ Naked Single');

    const branch = page.getByTestId(FieldWitnessOverlaySelectorsEnum.Branch);
    const outcome = page.getByTestId(FieldWitnessOverlaySelectorsEnum.Outcome);
    const linkProgress = page.getByTestId(HintStepNarrationSelectorsEnum.LINK_PROGRESS);
    const narrations = new Set<string>();
    let sawBranch = false;
    let sawOutcome = false;
    let sawScrolledPage = false;

    for (let pageNumber = walkthroughFirstPage; pageNumber <= pageCount; pageNumber += 1) {
        await expect(technique).toHaveText(pageNumber === pageCount ? 'Naked Single' : 'Nishio Forcing Chain');
        narrations.add((await narration.getAttribute('aria-label')) ?? (await narration.textContent()) ?? '');

        if (!sawBranch && (await branch.count())) {
            sawBranch = true;
            expect(await readCellLabels(page)).toEqual(labelsBefore);
            await expect(linkProgress).toHaveText('Link 4 of 19');
            await page.screenshot({ scale: 'css', path: testInfo.outputPath('hint-chain-walkthrough.png'), fullPage: true });
        }

        if (!sawOutcome && (await outcome.count())) {
            sawOutcome = true;
            await back.click();
            await expect(outcome).toHaveCount(0);
            await next.click();
            await expect(outcome).not.toHaveCount(0);
        }

        if (pageNumber < pageCount) {
            const canScroll = await narrationScroll.evaluate(element => element.scrollHeight > element.clientHeight);

            if (canScroll) {
                sawScrolledPage = true;
                await narrationScroll.evaluate(element => {
                    element.scrollTop = element.scrollHeight;
                });
            }

            await next.click();
            await expect(progress).toHaveAttribute('aria-label', `Step ${pageNumber + 1} of ${pageCount}`);

            if (canScroll) {
                expect(await narrationScroll.evaluate(element => element.scrollTop)).toBe(0);
            }
        }
    }

    expect(sawBranch).toBe(true);
    expect(sawOutcome).toBe(true);
    expect(sawScrolledPage).toBe(true);
    expect([...narrations].some(text => text.includes('r5c6=9'))).toBe(true);

    await apply.click();
    await expect(page.getByTestId(cellTestId(4, 5))).toHaveAttribute('aria-label', 'Row 5, column 6, 1');
});

test('teaches the reported Hardcore board a lone pointing pair, then the ALS-XZ elimination alone', async ({ page }) => {
    await openSharedHintPuzzle(page, hardcoreHintSharedPuzzleEncodedConstant);

    const technique = page.getByTestId(HintStepNarrationSelectorsEnum.Technique);
    const narration = page.getByTestId(HintStepNarrationSelectorsEnum.Narration);
    const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);
    const continueButton = page.getByTestId(HintPanelSelectorsEnum.ContinueButton);
    const backgroundsBefore = await readCellAttributes(page, 'background');

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await next.click();
    await expect(narration).toHaveText('In box 8, 5 fits only in the highlighted cells, and they all lie in row 7.');
    await page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON).click();
    await expect(continueButton).toHaveText('Apply & next');
    await continueButton.click();

    await expect(technique).toHaveText('ALS-XZ');
    await next.click();
    await expect(narration).toHaveText(
        'Each highlighted group has one more candidate than cells, and the two groups share a digit that only one of them can hold.'
    );
    expect(await countTintedCells(page, backgroundsBefore)).toBeLessThanOrEqual(maxPatternCellCount);

    await page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON).click();
    await expect(narration).toHaveText(/^One of the groups must hold .+ r9c7 cannot be 2\.$/u);
    expect(await countTintedCells(page, backgroundsBefore)).toBeLessThanOrEqual(maxPatternCellCount);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveCount(0);
    await expect(continueButton).toHaveText('Apply & next');
});

test(`reveals a digit on the reported AIC board after ${eliminationStreakLimit} elimination hints in a row`, async ({ page }) => {
    await openSharedHintPuzzle(page, aicDetourHintSharedPuzzleEncodedConstant);

    const technique = page.getByTestId(HintStepNarrationSelectorsEnum.Technique);

    await openHintAfter(page, eliminationStreakLimit);

    await expect(technique).toHaveText('Reveal');
    await expect(page.getByTestId(HintPanelSelectorsEnum.Progress)).toHaveCount(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveText('Place 1');
    await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
    await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).toHaveCount(0);
    await expect(page.getByTestId(cellTestId(5, 1))).toHaveAttribute('aria-label', 'Row 6, column 2, 1');

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await expect(technique).toHaveText('Hidden Single');
});

test(`continues a forcing-chain elimination hint from its first page into the reveal after ${eliminationStreakLimit} eliminations`, async ({
    page
}) => {
    await openSharedHintPuzzle(page, eliminationHintSharedPuzzleEncodedConstant);

    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);
    const narration = page.getByTestId(HintStepNarrationSelectorsEnum.Narration);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();

    for (let hintIndex = 0; hintIndex < eliminationForcingHintIndex; hintIndex += 1) {
        await revealHintWalkthrough(page);
        await applyHintEarly(page);
    }

    await revealHintWalkthrough(page);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveCount(0);

    const labelsBefore = await readCellLabels(page);
    const pageCount = await readPageCount(page);

    await page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON).click();
    await expect(progress).toHaveAttribute('aria-label', `Step ${pageCount} of ${pageCount}`);
    await expect(narration).toHaveText(/^If r2c7=6 → r\dc\d runs out of candidates\. So r2c7 is not 6\.$/u);

    await page.getByTestId(HintPanelSelectorsEnum.ContinueButton).click();
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Technique)).toHaveText('Reveal');
    await expect(progress).toHaveCount(0);
    await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveText('Place 1');
    expect(await readCellLabels(page)).toEqual(labelsBefore);
});

for (const viewport of [
    { width: mobileViewportWidth, height: viewportHeight },
    { width: desktopViewportWidth, height: viewportHeight },
    { width: landscapeViewportWidth, height: landscapeViewportHeight }
]) {
    const { width, height } = viewport;
    test(`renders the revealed chain links inside the safe-area gap at ${width}x${height}`, async ({ page }, testInfo) => {
        await page.setViewportSize(viewport);
        await openSharedHintPuzzle(page, eliminationHintSharedPuzzleEncodedConstant);

        const boardBounds = await readBoardBounds(page);

        await openHintAfter(page, eliminationForcingHintIndex);
        await revealHintWalkthrough(page);

        const contradiction = page.getByTestId(HintStepNarrationSelectorsEnum.CONTRADICTION);
        const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);

        while ((await contradiction.count()) === 0) {
            await next.click();
        }

        await expect(page.getByTestId(FieldWitnessOverlaySelectorsEnum.Branch)).not.toHaveCount(0);
        await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Narration)).toHaveText('Contradiction, so r2c7 is not 6.');
        await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Narration)).toHaveAttribute(
            'aria-label',
            /^If r2c7=6 → .+So r2c7 is not 6\.$/u
        );

        const chainBlocks = page.getByTestId(HintStepNarrationSelectorsEnum.CHAIN_BLOCKS);

        await expect(chainBlocks).toBeVisible();
        await expect(chainBlocks).toContainText(/r\dc\d = \d/u);
        await expect(page.getByTestId(HintStepNarrationSelectorsEnum.LINK_PROGRESS)).toHaveText(/^Link (?<count>\d+) of \k<count>$/u);
        await page.screenshot({ scale: 'css', path: testInfo.outputPath(`hint-chain-outcome-${width}.png`) });

        const finalCandidate = chainBlocks.getByText(/^r\dc\d = \d$/u).last();

        await finalCandidate.scrollIntoViewIfNeeded();
        await expect(finalCandidate).toBeInViewport({ ratio: 1 });
        await contradiction.last().scrollIntoViewIfNeeded();
        await expect(contradiction.last()).toBeInViewport({ ratio: 1 });
        await expect(page.getByTestId(HintPanelSelectorsEnum.FOOTER)).toBeInViewport({ ratio: 1 });

        const panel = await page.getByTestId(HintPanelSelectorsEnum.Root).boundingBox();

        expect(panel).not.toBeNull();
        expect((panel?.y ?? 0) + (panel?.height ?? 0)).toBeLessThanOrEqual(height);
        if (width === mobileViewportWidth) {
            expect(panel?.x).toBeGreaterThanOrEqual(panelHorizontalGap);
            expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeLessThanOrEqual(width - panelHorizontalGap);
            expect((panel?.y ?? 0) + (panel?.height ?? 0)).toBeLessThanOrEqual(height - panelBottomGap);
        }
        await expectHintReplacesControls(page, boardBounds);
    });
}

for (const bottomInset of [0, mobileBottomInset]) {
    test(`keeps the stepper row in place across pages with ${bottomInset}px bottom inset`, async ({ page }) => {
        await page.setViewportSize({ width: mobileViewportWidth, height: viewportHeight });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await openSharedHintPuzzle(page, pointingPairHintSharedPuzzleEncodedConstant);
        const boardBounds = await readBoardBounds(page);

        await page.getByTestId(HintButtonSelectorsEnum.Root).click();

        await page.addStyleTag({ content: `div[style*="safe-area-inset"] { padding-bottom: ${bottomInset}px !important; }` });
        await page.evaluate(() => window.dispatchEvent(new Event('resize')));
        await expect
            .poll(async () => {
                const panel = await page.getByTestId(HintPanelSelectorsEnum.Root).boundingBox();

                return (panel?.y ?? 0) + (panel?.height ?? 0);
            })
            .toBeLessThanOrEqual(viewportHeight - Math.max(bottomInset, panelHorizontalGap) - panelHorizontalGap);

        const footer = page.getByTestId(HintPanelSelectorsEnum.FOOTER);
        const primaryButton = page.getByTestId(HintPanelSelectorsEnum.NextButton).or(page.getByTestId(HintPanelSelectorsEnum.ApplyButton));
        const back = page.getByTestId(HintPanelSelectorsEnum.BackButton);
        const footerBounds = await footer.boundingBox();
        const pageCount = await readPageCount(page);

        await expect(back).toBeDisabled();
        expect(await back.evaluate(element => getComputedStyle(element).opacity)).toBe('0.4');

        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
            await expect(primaryButton).toHaveCount(1);
            expect(await footer.boundingBox()).toEqual(footerBounds);

            const primary = await primaryButton.boundingBox();

            expect((await back.boundingBox())?.height).toBe(primary?.height);
            expect((primary?.y ?? 0) + (primary?.height ?? 0)).toBeLessThanOrEqual(viewportHeight - panelBottomGap);

            if (pageNumber < pageCount) {
                await page.getByTestId(HintPanelSelectorsEnum.NextButton).click();
                await expect(back).toBeEnabled();
            }
        }

        await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toHaveText('Place 4');
        await expectHintReplacesControls(page, boardBounds);
        await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
        await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).not.toBeVisible();
    });
}

test('keeps the open hint on the same page across pause and resume without charging again', async ({ page }) => {
    await page.setViewportSize({ width: mobileViewportWidth, height: viewportHeight });
    await openSharedHintPuzzle(page, pointingPairHintSharedPuzzleEncodedConstant);

    const progress = page.getByTestId(HintPanelSelectorsEnum.Progress);
    const score = page.getByTestId(GameScreenSelectorsEnum.Score);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await revealHintWalkthrough(page);
    await page.getByTestId(HintPanelSelectorsEnum.NextButton).click();
    await expect(progress).toHaveAttribute('aria-label', 'Step 4 of 4');

    const narrationBefore = await page.getByTestId(HintStepNarrationSelectorsEnum.Narration).textContent();
    const scoreBefore = await score.textContent();

    await sendAppToBackground(page);
    await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
    await bringAppToForeground(page);
    await page.getByTestId(PauseScreenSelectorsEnum.ResumeButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });

    await expect(page.getByTestId(HintPanelSelectorsEnum.Root)).toBeVisible();
    await expect(progress).toHaveAttribute('aria-label', 'Step 4 of 4');
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Narration)).toHaveText(narrationBefore ?? '');
    await expect(score).toHaveText(scoreBefore ?? '');
});

test('ignores board keys while a hint is open and closes the hint with Escape', async ({ page }) => {
    await openSharedHintPuzzle(page, pointingPairHintSharedPuzzleEncodedConstant);

    const hintPanel = page.getByTestId(HintPanelSelectorsEnum.Root);
    const hintedCell = page.getByTestId(cellTestId(2, 1));
    const notedCell = page.getByTestId(cellTestId(0, 0));
    const dialogMessages: string[] = [];

    page.on('dialog', async dialog => {
        dialogMessages.push(dialog.message());
        await dialog.dismiss();
    });

    const notedCellLabel = await notedCell.getAttribute('aria-label');

    await notedCell.click();
    await page.keyboard.press('Shift+Digit5');
    await expect(notedCell).not.toHaveAttribute('aria-label', notedCellLabel ?? '');

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await expect(hintPanel).toBeVisible();
    await hintedCell.click();

    const labelsBefore = await readCellLabels(page);

    await page.keyboard.press('4');
    await page.keyboard.press('Shift+Digit4');
    await page.keyboard.press('Control+z');
    expect(await findChangedCellLabels(page, labelsBefore)).toEqual([]);
    await expect(hintPanel).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(hintPanel).not.toBeVisible();
    expect(dialogMessages).toEqual([]);

    await page.keyboard.press('4');
    await expect(hintedCell).toHaveAttribute('aria-label', 'Row 3, column 2, 4');
    await page.keyboard.press('Control+z');
    await page.keyboard.press('Control+z');
    await expect(notedCell).toHaveAttribute('aria-label', notedCellLabel ?? '');
});

test('moves keyboard focus into the open hint card, never into the hidden controls behind it, and back to the hint button on close', async ({
    page
}) => {
    await openSharedHintPuzzle(page, pointingPairHintSharedPuzzleEncodedConstant);

    const hintPanel = page.getByTestId(HintPanelSelectorsEnum.Root);
    const readFocusedTestId = async (): Promise<string | null> =>
        page.evaluate(() => document.activeElement?.closest('[data-testid]')?.getAttribute('data-testid') ?? null);
    const isFocusInHiddenControls = async (): Promise<boolean> =>
        page.evaluate(() => document.activeElement?.closest('[aria-hidden="true"], [inert]') !== null);

    await page.getByTestId(HintButtonSelectorsEnum.Root).press('Enter');

    await expect(hintPanel).toBeVisible();
    await expect
        .poll(async () =>
            page
                .getByTestId(HintStepNarrationSelectorsEnum.Technique)
                .evaluate(technique => technique.closest('[tabindex="-1"]') === document.activeElement)
        )
        .toBe(true);
    await expect(page.getByTestId(HintStepNarrationSelectorsEnum.Technique)).toHaveRole('heading');
    await expect(page.getByTestId(HintPanelSelectorsEnum.BackButton)).toHaveAccessibleName('Back');
    await expect(page.getByTestId(HintPanelSelectorsEnum.NextButton)).toHaveAccessibleName('Next');

    const focusedTestIds: (string | null)[] = [];

    for (let tabIndex = 0; tabIndex < 3; tabIndex += 1) {
        await page.keyboard.press('Tab');
        focusedTestIds.push(await readFocusedTestId());
    }

    expect(focusedTestIds).toEqual([
        HintPanelSelectorsEnum.DismissButton,
        HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON,
        HintPanelSelectorsEnum.NextButton
    ]);

    for (let tabIndex = 0; tabIndex < 6; tabIndex += 1) {
        await page.keyboard.press('Shift+Tab');
        expect(await isFocusInHiddenControls()).toBe(false);
    }

    const hintButton = page.getByTestId(HintButtonSelectorsEnum.Root);

    await page.keyboard.press('Escape');
    await expect(hintPanel).not.toBeVisible();
    await expect(hintButton).toBeFocused();

    await hintButton.press('Enter');
    await expect(hintPanel).toBeVisible();
    await page.getByTestId(HintPanelSelectorsEnum.DismissButton).press('Enter');
    await expect(hintPanel).not.toBeVisible();
    await expect(hintButton).toBeFocused();
});

const lightSelectedTextColor = 'rgb(0, 0, 0)';

test('shows the candidates an elimination hint strikes while candidates are hidden, then removes them on apply', async ({ page }) => {
    await openSharedHintPuzzle(page, eliminationHintSharedPuzzleEncodedConstant);

    const narration = page.getByTestId(HintStepNarrationSelectorsEnum.Narration);

    await page.getByTestId(HintButtonSelectorsEnum.Root).click();
    await revealHintWalkthrough(page);

    const strikeMatch = /r(?<row>\d)c(?<column>\d) cannot be (?<value>\d)/u.exec((await narration.textContent()) ?? '');
    const row = Number(strikeMatch?.groups?.['row']);
    const column = Number(strikeMatch?.groups?.['column']);
    const value = strikeMatch?.groups?.['value'] ?? '';
    const struckCell = page.getByTestId(cellTestId(row - 1, column - 1));
    const notesPattern = new RegExp(
        `^Row ${row}, column ${column}, empty, notes (?:\\d, )*${value}(?:, \\d)*, crossed out (?:\\d, )*${value}(?:, \\d)*$`,
        'u'
    );

    await expect(struckCell).toHaveAttribute('aria-label', notesPattern);
    const struckNote = struckCell.getByText(value, { exact: true });

    await expect(struckNote).toHaveCSS('text-decoration-line', 'line-through');

    await struckCell.click();
    await expect(struckNote).toHaveCSS('color', lightSelectedTextColor);

    await page.getByTestId(HintPanelSelectorsEnum.ContinueButton).click();
    await expect(page.getByTestId(HintPanelSelectorsEnum.Progress)).toHaveAttribute('aria-label', /^Step 1 of \d+$/u);
    await expect(struckCell).not.toHaveAttribute('aria-label', notesPattern);
});

test.describe('the reported naked pair hint in Ukrainian on a small phone', () => {
    test.use({ locale: 'uk-UA', viewport: { width: smallPhoneViewportWidth, height: smallPhoneViewportHeight } });

    test('explains the naked pair and the single it leaves in four complete, unclipped steps', async ({ page }) => {
        const narration = page.getByTestId(HintStepNarrationSelectorsEnum.Narration);
        const technique = page.getByTestId(HintStepNarrationSelectorsEnum.Technique);
        const next = page.getByTestId(HintPanelSelectorsEnum.NextButton);

        await page.goto(`/import?puzzle=${nakedPairPuzzle}`);
        await page.getByTestId(ImportScreenSelectorsEnum.PlayButton).click();
        await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
        await page.getByTestId(HintButtonSelectorsEnum.Root).click();
        await expect(page.getByTestId(HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN)).toHaveText('→ Відкритий одинак');

        for (const [pageIndex, [pageTechnique, pageNarration]] of nakedPairHintPages.entries()) {
            await expect(page.getByTestId(HintPanelSelectorsEnum.Progress)).toHaveAttribute(
                'aria-label',
                `Крок ${pageIndex + 1} із ${nakedPairHintPages.length}`
            );
            await expect(technique).toHaveText(pageTechnique);
            await expect(narration).toHaveText(pageNarration);
            expect(await isNarrationEndVisible(page)).toBe(true);

            if (pageIndex < nakedPairHintPages.length - 1) {
                await next.click();
            }
        }

        await expect(page.getByTestId(cellTestId(0, 0))).toHaveAttribute('aria-label', /, закреслено 6, 8$/u);
        await page.getByTestId(HintPanelSelectorsEnum.ApplyButton).click();
        await expect(page.getByTestId(cellTestId(0, 6))).toHaveAttribute('aria-label', /, 5$/u);
    });
});

test.describe('localized hint actions on a tablet', () => {
    test.use({ locale: 'uk-UA', viewport: { width: 1024, height: 1366 } });

    test('keeps the complete Show answer label readable beside the stepper buttons', async ({ page }) => {
        await page.goto(`/import?puzzle=${nakedPairPuzzle}`);
        await page.getByTestId(ImportScreenSelectorsEnum.PlayButton).click();
        await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });
        await page.getByTestId(HintButtonSelectorsEnum.Root).click();
        await page.getByTestId(HintPanelSelectorsEnum.NextButton).click();

        const showAnswer = page.getByTestId(HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON);

        await expect(showAnswer).toHaveText('Показати відповідь');
        await expect
            .poll(async () => (await page.getByTestId(HintStepNarrationSelectorsEnum.NARRATION_SCROLL).boundingBox())?.height ?? 0)
            .toBeGreaterThanOrEqual(minimumNarrationViewportHeight);
        expect(
            await showAnswer.evaluate(element => {
                const label = element.firstElementChild;

                return label !== null && label.scrollWidth <= label.clientWidth && getComputedStyle(label).whiteSpace !== 'nowrap';
            })
        ).toBe(true);
        await showAnswer.click();
        await expect(page.getByTestId(HintPanelSelectorsEnum.ApplyButton)).toBeVisible();
    });
});

test('keeps an open hint below the board when the window is resized', async ({ page }) => {
    const sizes = [
        { height: 1180, width: 820 },
        { height: 640, width: 360 },
        { height: 1180, width: 820 },
        { height: 820, width: 1180 },
        { height: 852, width: 393 }
    ];

    await page.setViewportSize({ height: 1180, width: 820 });
    await openSharedHintPuzzle(page, pointingPairHintSharedPuzzleEncodedConstant);
    await page.getByTestId(HintButtonSelectorsEnum.Root).click();

    const panel = page.getByTestId(HintPanelSelectorsEnum.Root).last();

    await expect(panel).toBeVisible();
    await page.waitForTimeout(hintEntranceSettleMilliseconds);

    for (const size of sizes) {
        await page.setViewportSize(size);
        await expect
            .poll(async () => {
                const [bounds, lastCell] = await Promise.all([panel.boundingBox(), page.getByTestId(cellTestId(8, 8)).boundingBox()]);

                if (bounds === null || lastCell === null) {
                    return false;
                }

                const isInside = bounds.y >= 0 && bounds.y + bounds.height <= size.height;
                const isClear = bounds.y >= lastCell.y + lastCell.height || bounds.x >= lastCell.x + lastCell.width;

                return isInside && isClear;
            })
            .toBe(true);
    }
});
