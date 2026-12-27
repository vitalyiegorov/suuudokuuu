import { expect, test } from "@playwright/test";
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
  WinnerScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";
import { forgeDailyPuzzle, getDailyDayNumber } from "@suuudokuuu/puzzle-forge";

import { isDefined } from "@rnw-community/shared";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";

import type { CDPSession, Page } from "@playwright/test";

const todayDateString = "2026-10-05";
const todayTime = new Date(`${todayDateString}T09:30:00.000Z`);
const todayDayNumber = getDailyDayNumber(todayDateString);
const gameScreenTimeoutMilliseconds = 15000;
const winnerScreenTimeoutMilliseconds = 15000;
const solveTestTimeoutMilliseconds = 120000;
const databaseIdleIntervalMilliseconds = 250;
const winDatabaseMessageLimit = 42;
const winExecutedCodeBudget = 2_500_000;
const databaseMessagesAttribute = "data-database-messages";
const pendingDatabaseMessagesAttribute = "data-pending-database-messages";
const appScriptPath = "/_expo/";

const countDatabaseMessages = (page: Page) =>
  page.addInitScript(
    ([messagesAttribute, pendingAttribute]) => {
      let sentMessages = 0;
      let pendingMessages = 0;
      const isQuery = (message: unknown) =>
        Array.isArray(message) && typeof message[0] === "number";
      const publishCounts = () => {
        document.documentElement.setAttribute(messagesAttribute, String(sentMessages));
        document.documentElement.setAttribute(pendingAttribute, String(pendingMessages));
      };

      window.Worker = class extends Worker {
        constructor(url: string | URL, options?: WorkerOptions) {
          super(url, options);
          this.addEventListener("message", ({ data }) => {
            pendingMessages -= Number(isQuery(data));
            publishCounts();
          });
        }

        override postMessage(message: unknown) {
          sentMessages += 1;
          pendingMessages += Number(isQuery(message));
          publishCounts();
          super.postMessage(message, []);
        }
      };
    },
    [databaseMessagesAttribute, pendingDatabaseMessagesAttribute] as const,
  );

const readCount = async (page: Page, attribute: string): Promise<number> =>
  Number(await page.locator("html").getAttribute(attribute));

const waitForIdleDatabase = async (page: Page): Promise<number> => {
  let previousMessages = 0;

  await expect
    .poll(
      async () => {
        const messages = await readCount(page, databaseMessagesAttribute);
        const newMessages = messages - previousMessages;
        previousMessages = messages;

        return newMessages + (await readCount(page, pendingDatabaseMessagesAttribute));
      },
      {
        intervals: [databaseIdleIntervalMilliseconds],
        timeout: gameScreenTimeoutMilliseconds,
      },
    )
    .toBe(0);

  return previousMessages;
};

const startCountingExecutedCode = async (page: Page): Promise<CDPSession> => {
  const profiler = await page.context().newCDPSession(page);
  await profiler.send("Profiler.enable");
  await profiler.send("Profiler.startPreciseCoverage", { callCount: true, detailed: true });

  return profiler;
};

const takeExecutedCodeCount = async (profiler: CDPSession): Promise<number> => {
  const { result: scripts } = await profiler.send("Profiler.takePreciseCoverage");

  return scripts
    .filter(({ url }) => url.includes(appScriptPath))
    .flatMap(({ functions }) => functions.flatMap(({ ranges }) => ranges))
    .reduce((total, { count }) => total + count, 0);
};

const openDailyTab = async (page: Page): Promise<void> => {
  await page.getByTestId(MainTabLayoutSelectorsEnum.Daily).click();
  await expect(page.getByTestId(DailyScreenSelectorsEnum.Root)).toBeVisible();
};

const solveUntilLastDigit = async (page: Page): Promise<string> => {
  const { sudoku } = forgeDailyPuzzle(todayDateString);
  const blankCells = sudoku.Field.flat().filter((cell) => sudoku.isBlankCell(cell));
  const lastBlankCell = blankCells.pop();

  await page.getByTestId(DailyScreenSelectorsEnum.ActionButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });

  for (const cell of blankCells) {
    await page.getByTestId(getCellTestId(cell.y, cell.x)).click();
    await page.keyboard.press(String(sudoku.getCorrectValue(cell)));
  }

  if (!isDefined(lastBlankCell)) {
    throw new Error("Today’s daily puzzle has no blank cells");
  }

  await page.getByTestId(getCellTestId(lastBlankCell.y, lastBlankCell.x)).click();

  return String(sudoku.getCorrectValue(lastBlankCell));
};

const enterLastDigit = async (page: Page, lastDigit: string): Promise<void> => {
  const lateScriptUrls: string[] = [];

  page.on("request", (request) => {
    if (request.resourceType() === "script") {
      lateScriptUrls.push(request.url());
    }
  });

  await page.keyboard.press(lastDigit);

  await expect(page.getByTestId(WinnerScreenSelectorsEnum.Root)).toBeVisible({
    timeout: winnerScreenTimeoutMilliseconds,
  });
  expect(lateScriptUrls).toStrictEqual([]);
};

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(todayTime);
});

test("offers today’s puzzle on a fresh profile", async ({ page }) => {
  await launchHome(page);
  await openDailyTab(page);

  const dailyScreen = page.getByTestId(DailyScreenSelectorsEnum.Root);

  await expect(page.getByTestId(DailyStreakPillSelectorsEnum.Streak)).toHaveText("0");
  await expect(page.getByTestId(DailyStreakPillSelectorsEnum.Root)).toHaveAttribute(
    "aria-label",
    "0 day streak",
  );
  await expect(dailyScreen.getByTestId(DailyWeekCardSelectorsEnum.BestStreak)).toHaveCount(0);
  await expect(
    dailyScreen.getByTestId(`${DailyWeekDaySelectorsEnum.Root}.${todayDayNumber}`),
  ).toHaveAttribute("aria-label", /Today$/u);
  await expect(
    dailyScreen.getByTestId(`${DailyWeekDaySelectorsEnum.Root}.${todayDayNumber + 1}`),
  ).toHaveAttribute("aria-label", /Upcoming$/u);
  await expect(dailyScreen.getByTestId(DailyTodaySummarySelectorsEnum.Root)).toBeVisible();
  await expect(dailyScreen.getByTestId(DailyRecentSolvesSelectorsEnum.Empty)).toBeVisible();
  await expect(dailyScreen.getByTestId(DailyScreenSelectorsEnum.ActionButton)).toHaveText(
    "Play today",
  );
});

test("solving today’s puzzle records its result and swaps the call to action for the next puzzle countdown", async ({
  page,
}) => {
  test.setTimeout(solveTestTimeoutMilliseconds);
  await countDatabaseMessages(page);
  const profiler = await startCountingExecutedCode(page);
  await launchHome(page);
  await openDailyTab(page);
  const lastDigit = await solveUntilLastDigit(page);
  await page.clock.pauseAt(todayTime);
  const messagesBeforeWin = await waitForIdleDatabase(page);
  await takeExecutedCodeCount(profiler);

  await enterLastDigit(page, lastDigit);
  const executedCode = await takeExecutedCodeCount(profiler);
  await profiler.detach();
  const databaseMessages = (await waitForIdleDatabase(page)) - messagesBeforeWin;

  expect(databaseMessages).toBeGreaterThan(0);
  expect(databaseMessages).toBeLessThanOrEqual(winDatabaseMessageLimit);
  expect(executedCode).toBeGreaterThan(0);
  expect(executedCode).toBeLessThan(winExecutedCodeBudget);
  await page.clock.resume();
  await page.clock.setFixedTime(todayTime);

  await page.getByTestId(WinnerScreenSelectorsEnum.HomeButton).click();
  await openDailyTab(page);

  const dailyScreen = page.getByTestId(DailyScreenSelectorsEnum.Root);

  await expect(page.getByTestId(DailyStreakPillSelectorsEnum.Streak)).toHaveText("1");
  await expect(
    dailyScreen.getByTestId(`${DailyWeekDaySelectorsEnum.Root}.${todayDayNumber}`),
  ).toHaveAttribute("aria-label", /Solved today$/u);
  await expect(dailyScreen.getByTestId(DailyTodayResultSelectorsEnum.Root)).toBeVisible();
  await expect(dailyScreen.getByTestId(DailyTodayResultStatsSelectorsEnum.Mistakes)).toHaveText(
    "0",
  );
  await expect(dailyScreen.getByTestId(DailyTodayResultStatsSelectorsEnum.Time)).not.toBeEmpty();
  await expect(dailyScreen.getByTestId(DailyTodayResultStatsSelectorsEnum.Score)).not.toBeEmpty();
  await expect(dailyScreen.getByTestId(DailyNextPuzzleBarSelectorsEnum.Countdown)).toHaveText(
    "New puzzle in 14 hr 30 min",
  );
  await expect(dailyScreen.getByTestId(DailyShareButtonSelectorsEnum.Button)).toBeVisible();
  await expect(dailyScreen.getByTestId(DailyScreenSelectorsEnum.ActionButton)).toHaveCount(0);
});

test("daily streak labels follow a language switch without a reload", async ({ page }) => {
  test.setTimeout(solveTestTimeoutMilliseconds);
  await launchHome(page);
  await openDailyTab(page);
  await enterLastDigit(page, await solveUntilLastDigit(page));

  await page.getByTestId(WinnerScreenSelectorsEnum.HomeButton).click();
  await openDailyTab(page);

  const dailyScreen = page.getByTestId(DailyScreenSelectorsEnum.Root);

  await expect(dailyScreen.getByTestId(DailyWeekCardSelectorsEnum.BestStreak)).toHaveText(
    "Best streak: 1 day",
  );

  await page.getByText("Settings", { exact: true }).click();
  await page.getByText(/^Language/u).click();
  await page
    .getByTestId(SettingsOptionSheetSelectorsEnum.Root)
    .getByText("Українська", { exact: true })
    .click();

  await page.getByTestId(MainTabLayoutSelectorsEnum.Daily).click();
  await expect(dailyScreen.getByTestId(DailyWeekCardSelectorsEnum.BestStreak)).toHaveText(
    "Найкраща серія: 1 день",
  );
});
