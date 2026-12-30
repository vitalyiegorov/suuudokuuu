import { expect, test } from "@playwright/test";
import { DifficultyEnum, Sudoku, defaultSudokuConfig, getFieldCell } from "@suuudokuuu/generator";
import { buildDifficultyPlayUrl } from "@suuudokuuu/landing-app/site";

const sudokuCellCount = 81;
const gridSize = 9;
const hardPagePath = "/sudoku/hard";

test("serves the Hard board in the static HTML and deep-links every play CTA to Hard", async ({
  request,
}) => {
  const response = await request.get(hardPagePath);

  expect(response.ok()).toBeTruthy();

  const html = await response.text();

  expect(html.match(/<td class="sudoku-cell"/gu) ?? []).toHaveLength(sudokuCellCount);
  expect(html).toContain("Play this puzzle here");
  expect(html).toContain(`href="${buildDifficultyPlayUrl(DifficultyEnum.Hard)}"`);
  expect(html).not.toContain("Play Hard in the full app");
});

test("accepts a digit on the first keyboard-focused cell without activation", async ({ page }) => {
  await page.goto(hardPagePath);

  const givens = (await page.locator(".difficulty-board__static td.sudoku-cell").allTextContents())
    .map((text) => text.trim() || ".")
    .join("");
  const solution = Sudoku.fromString(givens, defaultSudokuConfig).FullField;
  const firstValue = String(getFieldCell(solution, { x: 0, y: 0 }).value);
  await page.getByRole("button", { name: "Play this puzzle here" }).press("Enter");

  const firstCell = page.getByRole("gridcell", { name: /^r1c1,/u });
  await expect(firstCell).toHaveAccessibleName("r1c1, empty");
  await expect(firstCell).toBeFocused();
  await expect(firstCell).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press(firstValue);
  await expect(firstCell.locator(".field-cell__value")).toHaveText(firstValue);
});

test("plays the Hard board in place after the reader asks for it", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(hardPagePath);

  const staticBoard = page.locator(".difficulty-board__static");
  await expect(staticBoard.locator("td.sudoku-cell")).toHaveCount(sudokuCellCount);

  const givens = (await staticBoard.locator("td.sudoku-cell").allTextContents())
    .map((text) => text.trim() || ".")
    .join("");
  const solution = Sudoku.fromString(givens, defaultSudokuConfig).FullField.flat();
  const blankIndex = givens.indexOf(".");
  const blankLabel = `r${Math.floor(blankIndex / gridSize) + 1}c${(blankIndex % gridSize) + 1}`;
  const blankValue = String(solution[blankIndex]?.value);

  await expect(page.locator(".field-board")).toHaveCount(0);
  await page.getByRole("button", { name: "Play this puzzle here" }).click();

  const liveBoard = page.locator(".field-board");
  await expect(liveBoard.getByRole("gridcell")).toHaveCount(sudokuCellCount);
  await expect(staticBoard).toBeHidden();

  const blankCell = liveBoard.getByRole("gridcell", { name: new RegExp(`^${blankLabel},`, "u") });
  const entryButton = page.getByRole("button", { name: new RegExp(`^Enter ${blankValue},`, "u") });
  await blankCell.click();
  const rejectedDigit = blankValue === "1" ? "2" : "1";
  const rejectedDigitButton = page.getByRole("button", {
    name: new RegExp(`^Enter ${rejectedDigit},`, "u"),
  });
  await rejectedDigitButton.click();
  await expect(blankCell).toHaveAttribute("data-wrong", "true");
  await expect(blankCell.locator(".field-cell__value")).toHaveText(rejectedDigit);
  await page.getByRole("button", { name: "Erase" }).click();
  await expect(blankCell).toHaveAttribute("data-wrong", "false");
  await rejectedDigitButton.click();
  await expect(blankCell).toHaveAttribute("data-wrong", "true");
  await liveBoard.locator("[data-given='true']").first().click();
  await page.getByRole("button", { name: "Erase" }).press("Enter");
  await expect(blankCell).toHaveAttribute("data-wrong", "true");
  await blankCell.click();
  const notesButton = page.getByRole("button", { name: "Notes" });
  await notesButton.click();
  await entryButton.click();
  await expect(blankCell.locator(".field-cell__candidates")).toContainText(blankValue);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(blankCell).toHaveAttribute("data-wrong", "false");
  await notesButton.click();
  await entryButton.click();
  await expect(
    liveBoard.getByRole("gridcell", { name: `${blankLabel}, ${blankValue}` }),
  ).toBeVisible();

  await expect(page.getByRole("link", { name: "Play Hard in the full app" })).toHaveAttribute(
    "href",
    buildDifficultyPlayUrl(DifficultyEnum.Hard),
  );
  const chatGptLink = page.getByRole("link", { name: "Play in ChatGPT" });
  const originalChatHref = `https://chatgpt.com/?q=${encodeURIComponent(`Use Suuudokuuu to play this Sudoku: ${givens}`)}`;
  await expect(chatGptLink).toHaveAttribute("href", originalChatHref);

  const readCellLabels = async () =>
    (
      await liveBoard
        .getByRole("gridcell")
        .evaluateAll((cells) => cells.map((cell) => cell.ariaLabel))
    ).join("|");
  const playedCellLabels = await readCellLabels();
  const newPuzzleButton = page.getByRole("button", { name: "New Hard puzzle" });
  await newPuzzleButton.click();
  await expect.poll(readCellLabels).not.toBe(playedCellLabels);
  await expect(newPuzzleButton).toBeEnabled();
  await expect(chatGptLink).not.toHaveAttribute("href", originalChatHref);

  expect(pageErrors).toEqual([]);
});
