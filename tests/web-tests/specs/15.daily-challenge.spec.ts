import { expect, test } from '@playwright/test';
import {
    DailyWeekCardSelectorsEnum,
    DailyNextPuzzleBarSelectorsEnum,
    DailyRecentSolvesSelectorsEnum,
    DailyScreenSelectorsEnum,
    DailyShareButtonSelectorsEnum,
    DailyStreakPillSelectorsEnum,
    DailyTodayResultSelectorsEnum,
    DailyTodayResultStatsSelectorsEnum,
    DailyTodaySummarySelectorsEnum,
    DailyWeekDaySelectorsEnum,
    GameScreenSelectorsEnum,
    MainTabLayoutSelectorsEnum,
    SettingsOptionSheetSelectorsEnum,
    WinnerScreenSelectorsEnum
} from '@suuudokuuu/game-app/src/selectors';
import { forgeDailyPuzzle, getDailyDayNumber } from '@suuudokuuu/puzzle-forge';

import { isDefined } from '@rnw-community/shared';

import { getCellTestId } from '../src/game/util/get-cell-test-id.util.ts';
import { launchHome } from '../src/game/util/launch-home.util.ts';

import type { Page } from '@playwright/test';

const todayDateString = '2026-10-05';
const todayDayNumber = getDailyDayNumber(todayDateString);
const gameScreenTimeoutMilliseconds = 15000;
const winnerScreenTimeoutMilliseconds = 15000;
const solveTestTimeoutMilliseconds = 120000;
const winnerScreenLatencyBudgetMilliseconds = 750;

const measureWinnerScreenLatency = (page: Page): Promise<number> =>
    page.evaluate(
        winnerScreenSelector =>
            new Promise<number>(resolve => {
                window.addEventListener(
                    'keydown',
                    () => {
                        const pressedAt = performance.now();
                        const pollWinnerScreen = (): void => {
                            if (document.querySelector(winnerScreenSelector) === null) {
                                requestAnimationFrame(pollWinnerScreen);

                                return;
                            }
                            resolve(performance.now() - pressedAt);
                        };
                        pollWinnerScreen();
                    },
                    { capture: true, once: true }
                );
            }),
        `[data-testid="${WinnerScreenSelectorsEnum.Root}"]`
    );

const openDailyTab = async (page: Page): Promise<void> => {
    await page.getByTestId(MainTabLayoutSelectorsEnum.Daily).click();
    await expect(page.getByTestId(DailyScreenSelectorsEnum.Root)).toBeVisible();
};

const solveTodaysDaily = async (page: Page): Promise<number> => {
    const { sudoku } = forgeDailyPuzzle(todayDateString);
    const blankCells = sudoku.Field.flat().filter(cell => sudoku.isBlankCell(cell));
    const lastBlankCell = blankCells.pop();

    await page.getByTestId(DailyScreenSelectorsEnum.ActionButton).click();
    await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({ timeout: gameScreenTimeoutMilliseconds });

    for (const cell of blankCells) {
        await page.getByTestId(getCellTestId(cell.y, cell.x)).click();
        await page.keyboard.press(String(sudoku.getCorrectValue(cell)));
    }

    if (!isDefined(lastBlankCell)) {
        throw new Error('Today’s daily puzzle has no blank cells');
    }

    const lateScriptUrls: string[] = [];

    page.on('request', request => {
        if (request.resourceType() === 'script') {
            lateScriptUrls.push(request.url());
        }
    });

    const winnerScreenLatency = measureWinnerScreenLatency(page);
    await page.getByTestId(getCellTestId(lastBlankCell.y, lastBlankCell.x)).click();
    await page.keyboard.press(String(sudoku.getCorrectValue(lastBlankCell)));

    await expect(page.getByTestId(WinnerScreenSelectorsEnum.Root)).toBeVisible({ timeout: winnerScreenTimeoutMilliseconds });
    expect(lateScriptUrls).toStrictEqual([]);

    return winnerScreenLatency;
};

test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date(`${todayDateString}T09:30:00.000Z`));
});

test('offers today’s puzzle on a fresh profile', async ({ page }) => {
    await launchHome(page);
    await openDailyTab(page);

    const dailyScreen = page.getByTestId(DailyScreenSelectorsEnum.Root);

    await expect(page.getByTestId(DailyStreakPillSelectorsEnum.Streak)).toHaveText('0');
    await expect(page.getByTestId(DailyStreakPillSelectorsEnum.Root)).toHaveAttribute('aria-label', '0 day streak');
    await expect(dailyScreen.getByTestId(DailyWeekCardSelectorsEnum.BestStreak)).toHaveCount(0);
    await expect(dailyScreen.getByTestId(`${DailyWeekDaySelectorsEnum.Root}.${todayDayNumber}`)).toHaveAttribute('aria-label', /Today$/u);
    await expect(dailyScreen.getByTestId(`${DailyWeekDaySelectorsEnum.Root}.${todayDayNumber + 1}`)).toHaveAttribute(
        'aria-label',
        /Upcoming$/u
    );
    await expect(dailyScreen.getByTestId(DailyTodaySummarySelectorsEnum.Root)).toBeVisible();
    await expect(dailyScreen.getByTestId(DailyRecentSolvesSelectorsEnum.Empty)).toBeVisible();
    await expect(dailyScreen.getByTestId(DailyScreenSelectorsEnum.ActionButton)).toHaveText('Play today');
});

test(
    'solving today’s puzzle records its result and swaps the call to action for the next puzzle countdown',
    { tag: '@latency' },
    async ({ page }) => {
        test.setTimeout(solveTestTimeoutMilliseconds);
        await launchHome(page);
        await openDailyTab(page);
        expect(await solveTodaysDaily(page)).toBeLessThan(winnerScreenLatencyBudgetMilliseconds);

        await page.getByTestId(WinnerScreenSelectorsEnum.HomeButton).click();
        await openDailyTab(page);

        const dailyScreen = page.getByTestId(DailyScreenSelectorsEnum.Root);

        await expect(page.getByTestId(DailyStreakPillSelectorsEnum.Streak)).toHaveText('1');
        await expect(dailyScreen.getByTestId(`${DailyWeekDaySelectorsEnum.Root}.${todayDayNumber}`)).toHaveAttribute(
            'aria-label',
            /Solved today$/u
        );
        await expect(dailyScreen.getByTestId(DailyTodayResultSelectorsEnum.Root)).toBeVisible();
        await expect(dailyScreen.getByTestId(DailyTodayResultStatsSelectorsEnum.Mistakes)).toHaveText('0');
        await expect(dailyScreen.getByTestId(DailyTodayResultStatsSelectorsEnum.Time)).not.toBeEmpty();
        await expect(dailyScreen.getByTestId(DailyTodayResultStatsSelectorsEnum.Score)).not.toBeEmpty();
        await expect(dailyScreen.getByTestId(DailyNextPuzzleBarSelectorsEnum.Countdown)).toHaveText('New puzzle in 14 hr 30 min');
        await expect(dailyScreen.getByTestId(DailyShareButtonSelectorsEnum.Button)).toBeVisible();
        await expect(dailyScreen.getByTestId(DailyScreenSelectorsEnum.ActionButton)).toHaveCount(0);
    }
);

test('daily streak labels follow a language switch without a reload', async ({ page }) => {
    test.setTimeout(solveTestTimeoutMilliseconds);
    await launchHome(page);
    await openDailyTab(page);
    await solveTodaysDaily(page);

    await page.getByTestId(WinnerScreenSelectorsEnum.HomeButton).click();
    await openDailyTab(page);

    const dailyScreen = page.getByTestId(DailyScreenSelectorsEnum.Root);

    await expect(dailyScreen.getByTestId(DailyWeekCardSelectorsEnum.BestStreak)).toHaveText('Best streak: 1 day');

    await page.getByText('Settings', { exact: true }).click();
    await page.getByText(/^Language/u).click();
    await page.getByTestId(SettingsOptionSheetSelectorsEnum.Root).getByText('Українська', { exact: true }).click();

    await page.getByTestId(MainTabLayoutSelectorsEnum.Daily).click();
    await expect(dailyScreen.getByTestId(DailyWeekCardSelectorsEnum.BestStreak)).toHaveText('Найкраща серія: 1 день');
});
