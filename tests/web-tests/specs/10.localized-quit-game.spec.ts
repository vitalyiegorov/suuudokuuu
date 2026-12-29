import { expect, test } from "@playwright/test";
import {
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  PauseScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { bringAppToForeground } from "../src/browser/util/bring-app-to-foreground.util.ts";
import { sendAppToBackground } from "../src/browser/util/send-app-to-background.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { quitCurrentGame } from "../src/game/util/quit-current-game.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";

const pauseScreenTimeoutMilliseconds = 10000;
const gameScreenTimeoutMilliseconds = 15000;

test.use({ locale: "uk-UA" });

test("goes home from the game screen and starts another game when the app language translates OK", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);

  await quitCurrentGame(page);
  await expect(page.getByTestId(HomeScreenSelectorsEnum.ResumeButton)).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await startNewGame(page);
});

test("goes home from the pause screen and starts another game when the app language translates OK", async ({
  page,
}) => {
  await launchHome(page);
  await startNewGame(page);

  await sendAppToBackground(page);
  await expect(page.getByTestId(PauseScreenSelectorsEnum.Root)).toBeVisible({
    timeout: pauseScreenTimeoutMilliseconds,
  });
  await bringAppToForeground(page);

  await quitCurrentGame(page, PauseScreenSelectorsEnum.HomeButton);
  page.once("dialog", (dialog) => void dialog.accept());
  await startNewGame(page);
});

test("asks once before it replaces the run when Start is pressed as soon as the play screen appears", async ({
  page,
}) => {
  const questions: string[] = [];

  await launchHome(page);
  await startNewGame(page);

  page.on("dialog", (dialog) => {
    questions.push(dialog.message());

    return dialog.accept();
  });

  await Promise.all([
    page.waitForFunction((startButtonSelector) => {
      const startButton = document.querySelector<HTMLElement>(startButtonSelector);

      if (startButton?.checkVisibility() !== true) {
        return false;
      }
      startButton.click();

      return true;
    }, `[data-testid="${HomeScreenSelectorsEnum.StartButton}"]`),
    page.getByTestId(GameScreenSelectorsEnum.QuitButton).click(),
  ]);

  await expect(page).toHaveURL(/\/game$/u, { timeout: gameScreenTimeoutMilliseconds });
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
  expect(questions).toHaveLength(1);
});
