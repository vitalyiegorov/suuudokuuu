import { expect, test } from "@playwright/test";
import {
  DifficultyComplexityOptionSelectorsEnum,
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  PauseScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { launchHome } from "../src/game/util/launch-home.util.ts";
import { quitCurrentGame } from "../src/game/util/quit-current-game.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";

test("starts and quits a new game from the home screen", async ({ page }) => {
  await launchHome(page);
  const homeScreen = page.getByTestId(HomeScreenSelectorsEnum.Root);
  await expect(homeScreen.getByText("Difficulty", { exact: true })).toBeVisible();
  await expect(homeScreen.getByText("Newbie", { exact: true })).toBeVisible();
  await expect(homeScreen.getByText("Mistakes", { exact: true })).toBeVisible();

  await startNewGame(page);
  await expect(page.getByTestId(GameScreenSelectorsEnum.Score)).toHaveText("0");
  await expect(page.getByText("0/3")).toBeVisible();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Level)).not.toBeVisible();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Rating)).not.toBeVisible();

  await quitCurrentGame(page);
  await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toBeVisible();
});

test("starts the difficulty the player tapped last when two taps land together", async ({
  page,
}) => {
  await launchHome(page);

  const testIds = ["Hard", "Easy"].map(
    (difficulty) => `${DifficultyComplexityOptionSelectorsEnum.Option}.${difficulty}`,
  );

  await page.evaluate(
    (optionTestIds) =>
      optionTestIds.forEach((testId) => {
        document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)?.click();
      }),
    testIds,
  );
  await expect(page.getByTestId(HomeScreenSelectorsEnum.StartButton)).toContainText("Easy");
  await startNewGame(page);
  await page.getByTestId(GameScreenSelectorsEnum.PauseButton).click();
  await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toContainText("Easy");
});

test("starts with the mistake limit the player tapped last when two taps land together", async ({
  page,
}) => {
  await launchHome(page);

  await page.evaluate(
    (optionTestIds) =>
      optionTestIds.forEach((testId) => {
        document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)?.click();
      }),
    [0, 3].map((maxMistakes) => `${HomeScreenSelectorsEnum.MistakeOption}.${maxMistakes}`),
  );
  await startNewGame(page);
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toContainText("0/3");
});

for (const { badgeName, locale } of [
  { badgeName: "Ukraine unterstützen", locale: "de-DE" },
  { badgeName: "دعم أوكرانيا", locale: "ar" },
]) {
  test.describe(`home header in ${locale}`, () => {
    test.use({ locale, viewport: { width: 568, height: 320 } });

    test("fits the title beside the badge on a narrow phone and restores it after rotation", async ({
      page,
    }) => {
      await launchHome(page);

      const title = page.getByText("suuudokuuu", { exact: true });
      const badge = page.getByRole("link", { name: badgeName });
      const getTitleFontSize = () =>
        title.evaluate((element) => getComputedStyle(element).fontSize);
      const isTitleClear = async () => {
        const [titleBox, badgeBox] = await Promise.all([title.boundingBox(), badge.boundingBox()]);

        return (
          titleBox !== null &&
          badgeBox !== null &&
          (titleBox.x + titleBox.width <= badgeBox.x || badgeBox.x + badgeBox.width <= titleBox.x)
        );
      };
      const landscapeFontSize = await getTitleFontSize();

      await page.setViewportSize({ width: 315, height: 568 });
      await expect.poll(getTitleFontSize).not.toBe(landscapeFontSize);
      await expect.poll(isTitleClear).toBe(true);
      await expect
        .poll(() => title.evaluate((element) => element.scrollWidth <= element.clientWidth))
        .toBe(true);

      await page.setViewportSize({ width: 568, height: 320 });
      await expect.poll(getTitleFontSize).toBe(landscapeFontSize);
    });
  });
}
