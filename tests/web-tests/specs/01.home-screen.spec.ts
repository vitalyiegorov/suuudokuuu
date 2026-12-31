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

for (const { flagName, locale, word } of [
  { flagName: "Spenden für die Ukraine", locale: "de-DE", word: "Spenden" },
  { flagName: "تبرّع لأوكرانيا", locale: "ar", word: "تبرّع" },
]) {
  test.describe(`home header in ${locale}`, () => {
    test.use({ locale, viewport: { width: 315, height: 568 } });

    test("keeps the whole title clear of the donation link on a narrow phone", async ({ page }) => {
      await launchHome(page);

      const title = page.getByRole("heading", { name: "suuudokuuu" });
      const flag = page.getByRole("link", { name: flagName });

      await expect(flag).toHaveText(word);

      const getEdges = (element: Element) => {
        const { left, right } = element.getBoundingClientRect();

        return { left, right };
      };
      const [titleEdges, flagEdges] = await Promise.all([
        title.evaluate(getEdges),
        flag.evaluate(getEdges),
      ]);

      expect(Math.min(titleEdges.right, flagEdges.right)).toBeLessThanOrEqual(
        Math.max(titleEdges.left, flagEdges.left),
      );
      expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
    });
  });
}
