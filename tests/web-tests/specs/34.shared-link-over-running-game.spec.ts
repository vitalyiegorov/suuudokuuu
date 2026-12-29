import { expect, test } from "@playwright/test";
import {
  ChallengeAcceptScreenSelectorsEnum,
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { openSharedChallenge } from "../src/share/util/open-shared-challenge.util.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

import type { Page } from "@playwright/test";

const replacementQuestion = "Stop current run?\nAll progress will be lost";

const puzzle = {
  buttonTestId: SharedScreenSelectorsEnum.ConfirmButton,
  link: SharedLinksConstant.revealHintPuzzle,
  move: { value: 1, x: 1, y: 0 },
  name: "a shared puzzle",
  openLink: openSharedPuzzle,
};
const handoff = {
  buttonTestId: SharedScreenSelectorsEnum.ConfirmButton,
  link: SharedLinksConstant.handoffGame,
  move: { value: 5, x: 0, y: 0 },
  name: "a handed over game",
  openLink: openSharedPuzzle,
};
const challenge = {
  buttonTestId: ChallengeAcceptScreenSelectorsEnum.AcceptButton,
  link: SharedLinksConstant.losingChallenge,
  move: { value: 9, x: 4, y: 0 },
  name: "a shared challenge",
  openLink: openSharedChallenge,
};

const answerDialogs = (page: Page, answers: boolean[]): string[] => {
  const questions: string[] = [];

  page.on("dialog", (dialog) => {
    questions.push(dialog.message());

    return answers.shift() === true ? dialog.accept() : dialog.dismiss();
  });

  return questions;
};

const openSharedBoard = async (
  page: Page,
  { buttonTestId, link, openLink }: typeof puzzle | typeof handoff | typeof challenge,
): Promise<void> => {
  await openLink(page, link);
  await page.getByTestId(buttonTestId).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
};

const startGameWithMove = async (
  page: Page,
  game: typeof puzzle | typeof handoff | typeof challenge,
): Promise<string> => {
  const { value, x, y } = game.move;

  await openSharedBoard(page, game);
  await page.getByTestId(getCellTestId(y, x)).click();
  await page.getByTestId(getValueButtonTestId(value)).click();
  await expect(page.getByTestId(getCellTestId(y, x))).toHaveText(String(value));
  await expect(page.getByTestId(GameScreenSelectorsEnum.Score)).not.toHaveText("0");

  return page.getByRole("grid").innerText();
};

const expectContinueOpens = async (page: Page, board: string): Promise<void> => {
  await page.getByTestId(HomeScreenSelectorsEnum.ResumeButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible();
  await expect.poll(() => page.getByRole("grid").innerText()).toBe(board);
};

for (const [shared, running] of [
  [puzzle, handoff],
  [handoff, challenge],
  [challenge, puzzle],
] as const) {
  test(`asks before ${shared.name} replaces the running game`, async ({ page }) => {
    const questions = answerDialogs(page, [false, true]);
    const board = await startGameWithMove(page, running);

    await shared.openLink(page, shared.link);
    await page.getByTestId(shared.buttonTestId).click();
    await expect.poll(() => questions).toEqual([replacementQuestion]);
    await expect(page.getByTestId(shared.buttonTestId)).toBeVisible();

    await launchHome(page);
    await expectContinueOpens(page, board);

    await openSharedBoard(page, shared);
    await expect.poll(() => page.getByRole("grid").innerText()).not.toBe(board);
    expect(questions).toEqual([replacementQuestion, replacementQuestion]);
  });

  test(`opens ${shared.name} without a question when no game is running`, async ({ page }) => {
    const questions = answerDialogs(page, []);

    await openSharedBoard(page, shared);
    expect(questions).toEqual([]);
  });

  test(`continues the running game when ${shared.name} is the same one`, async ({ page }) => {
    const questions = answerDialogs(page, []);
    const board = await startGameWithMove(page, shared);

    await openSharedBoard(page, shared);
    await expect.poll(() => page.getByRole("grid").innerText()).toBe(board);
    expect(questions).toEqual([]);
  });
}

test("asks before a handed over game with other moves of the same puzzle", async ({ page }) => {
  const questions = answerDialogs(page, [false]);
  const board = await startGameWithMove(page, {
    ...handoff,
    link: SharedLinksConstant.earlierHandoffGame,
  });

  await openSharedPuzzle(page, handoff.link);
  await page.getByTestId(handoff.buttonTestId).click();
  await expect.poll(() => questions).toEqual([replacementQuestion]);

  await launchHome(page);
  await expectContinueOpens(page, board);
});

test("keeps the running game when the shared puzzle cannot be opened", async ({ page }) => {
  const questions = answerDialogs(page, [true, true]);
  const board = await startGameWithMove(page, puzzle);

  await openSharedPuzzle(page, SharedLinksConstant.unsolvablePuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect.poll(() => questions).toEqual([replacementQuestion, "Invalid Sudoku\n"]);

  await expectContinueOpens(page, board);
});
