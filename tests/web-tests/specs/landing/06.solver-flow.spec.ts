import { expect, test } from "@playwright/test";

import { SharedLinksConstant } from "../../src/share/constant/shared-links.constant.ts";
import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";

import type { Page } from "@playwright/test";

const solverPagePath = "/solver";

const entryCellCount = 81;
const liveBoardGridCellCount = 81;
const maxStepAdvanceAttempts = 20;
const everestPuzzleEntry =
  "800000000003600000070090200050007000000045700000100030001000068008500010090000400";
const emptyPuzzleEntry = ".".repeat(entryCellCount);
const contradictoryPuzzleEntry = `11${".".repeat(entryCellCount - 2)}`;
const pastedPuzzle =
  "000260701680070090190004500820100040004602900050003028009300074040050036703018000";
const sharedPuzzleLink = `https://www.suuudokuuu.com/shared/${SharedLinksConstant.pointingPairHintPuzzle}`;
const unreadableSharedPuzzleLink = "https://www.suuudokuuu.com/shared/invalid";
const sharedPuzzleEntry =
  ".3.1.......17..63.5..623..1...2...13..38.1..61..3.48..357986142894512367.1.437.8.";
const steppedThroughCount = 3;
const shortPuzzleEntry = pastedPuzzle.slice(1);
const separatedPuzzleEntry = [
  "---|26-|7-1",
  "68-|-7-|-9-",
  "19-|--4|5--",
  "---+---+---",
  "82-|1--|-4-",
  "--4|6-2|9--",
  "-5-|--3|-28",
  "---+---+---",
  "--9|3--|-74",
  "-4-|-5-|-36",
  "7-3|-18|---",
].join("\n");

const originalPuzzlePrompt = `Use Suuudokuuu to play this Sudoku: ${pastedPuzzle.replaceAll("0", ".")}`;
const pastedPuzzleRows = Array.from(pastedPuzzle.matchAll(/.{9}/gu), ([row]) => row);
const recognizedPastes = [
  {
    source: "a link from another sudoku site",
    text: `https://www.sudokuwiki.org/sudoku.htm?bd=${pastedPuzzle}`,
  },
  { source: "a grid under a numbered title", text: `Puzzle 1\n${pastedPuzzleRows.join("\n")}` },
  { source: "a grid with x for blanks", text: pastedPuzzle.replaceAll("0", "x") },
];

const holdScripts = async (page: Page): Promise<() => void> => {
  const { promise: scriptsReleased, resolve: releaseScripts } = Promise.withResolvers<null>();
  await page.route("**/*.js", async (route) => {
    await scriptsReleased;
    await route.continue();
  });

  return () => releaseScripts(null);
};

test("serves the solver shell, the entry grid and the article prose as static markup", async ({
  request,
}) => {
  const html = await fetchPageHtml(request, solverPagePath);

  expect(html.match(/class="solver-entry__cell"/gu) ?? []).toHaveLength(entryCellCount);
  expect(html).toContain('<div class="solver-workbench">');
  expect(html).toContain("Solve step by step");
  expect(html).toContain("Or paste an 81-cell puzzle");
  expect(html).toContain(
    "A sudoku solver is a program that takes an unfinished 9×9 grid and returns the completed one.",
  );
});

test("narrates a unique puzzle step by step and replays a step on a live board", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await page.goto(solverPagePath);
  await page.getByRole("button", { name: "Load a sample puzzle" }).click();
  await page.getByRole("button", { name: "Solve step by step" }).click();

  await expect(page.locator('.solver-notice[data-tone="success"]')).toContainText(
    "Verified unique",
  );

  const steps = page.locator(".solver-steps__item");

  await expect(steps.first()).toBeVisible();
  await expect(steps.first().locator(".solver-steps__technique")).toHaveAttribute(
    "href",
    /^\/techniques\//u,
  );
  await expect(page.locator(".solver-result .puzzle-board td.sudoku-cell")).toHaveCount(
    entryCellCount,
  );

  await steps.first().locator(".solver-steps__toggle").click();

  await expect(
    steps.first().locator(".solver-preview .field-board").getByRole("gridcell"),
  ).toHaveCount(liveBoardGridCellCount);
  await expect(steps.first().locator(".field-step-player__narration")).toHaveText(/.+/u);

  const forwardButton = steps.first().locator(".field-step-player [data-primary='true']");
  for (
    let attempt = 0;
    attempt < maxStepAdvanceAttempts && (await forwardButton.isVisible());
    attempt += 1
  ) {
    await forwardButton.press("Enter");
  }

  await expect(forwardButton).toHaveCount(0);
  await expect(steps.first().locator(".field-cell[tabindex='0']")).toBeFocused();

  expect(consoleErrors).toEqual([]);
});

test("steps through a pasted puzzle from the first move to the finished grid", async ({ page }) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(pastedPuzzle);
  await page.getByRole("button", { name: "Solve step by step" }).click();

  await expect(page.locator(".solver-result .solver-output")).toContainText("SE rating");
  await expect(page.getByRole("link", { name: "Play in ChatGPT" })).toHaveAttribute(
    "href",
    `https://chatgpt.com/?q=${encodeURIComponent(originalPuzzlePrompt)}`,
  );

  const steps = page.locator(".solver-steps__item");
  const stepStatus = page.locator(".solver-step-controls__status");

  await page.getByRole("button", { name: "Step through from the start" }).click();
  await expect(stepStatus).toHaveText(/^Step 1 of \d+$/u);

  for (let stepNumber = 2; stepNumber <= steppedThroughCount; stepNumber += 1) {
    await page.getByRole("button", { name: "Go to the next step" }).click();
    await expect(stepStatus).toHaveText(new RegExp(`^Step ${stepNumber} of \\d+$`, "u"));
  }

  await steps.last().locator(".solver-steps__toggle").click();

  await expect(stepStatus).toContainText("the last one");
  await expect(page.getByRole("button", { name: "Go to the next step" })).toBeDisabled();
  await expect(
    steps.last().locator(".solver-preview .field-board").getByRole("gridcell"),
  ).toHaveCount(liveBoardGridCellCount);
});

test("reports a pasted puzzle that does not hold exactly 81 cells instead of padding it", async ({
  page,
}) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(shortPuzzleEntry);

  await expect(page.locator('.solver-notice[data-tone="error"]')).toContainText(
    "That text holds 80 cells, but a sudoku needs exactly 81",
  );
  await expect(page.getByRole("button", { name: "Solve step by step" })).toBeDisabled();
});

test("reads dashes as blanks and ignores box separators in a pasted grid", async ({ page }) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(separatedPuzzleEntry);
  await page.getByRole("button", { name: "Solve step by step" }).click();

  await expect(page.locator('.solver-notice[data-tone="success"]')).toContainText(
    "Verified unique",
  );
});

for (const { source, text } of recognizedPastes) {
  test(`reads the puzzle from ${source}`, async ({ page }) => {
    await page.goto(solverPagePath);
    await page.locator(".solver-entry__input").fill(text);
    await page.getByRole("button", { name: "Solve step by step" }).click();

    await expect(page.getByRole("link", { name: "Play in ChatGPT" })).toHaveAttribute(
      "href",
      `https://chatgpt.com/?q=${encodeURIComponent(originalPuzzlePrompt)}`,
    );
  });
}

test("imports a puzzle from a Suuudokuuu share link", async ({ page }) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(sharedPuzzleLink);

  await expect(page.locator(".solver-entry__input")).toHaveValue(sharedPuzzleEntry);
});

test("applies a digit that comes from the solution", async ({ page }) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(everestPuzzleEntry);
  await page.getByRole("button", { name: "Solve step by step" }).click();

  const revealedStep = page
    .locator(".solver-steps__item")
    .filter({ hasText: "Filled from the solution" })
    .first();
  await revealedStep.locator(".solver-steps__toggle").click();
  await revealedStep.getByRole("button", { name: "Apply to the board" }).click();

  await expect(revealedStep.locator(".field-step-player__controls")).toHaveCount(0);
  await expect(
    revealedStep.getByRole("gridcell", { name: "r8c7" }).locator(".field-cell__value"),
  ).toHaveText("9");
});

test("refuses to narrate an empty grid because it has more than one solution", async ({ page }) => {
  await page.goto(solverPagePath);

  await expect(page.locator(".solver-entry__input")).toHaveValue(emptyPuzzleEntry);

  await page.getByRole("button", { name: "Solve step by step" }).click();

  await expect(page.locator('.solver-notice[data-tone="error"]')).toContainText(
    "More than one solution",
  );
});

test("reports a contradictory grid as having no solution", async ({ page }) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(contradictoryPuzzleEntry);
  await page.getByRole("button", { name: "Solve step by step" }).click();

  await expect(page.locator('.solver-notice[data-tone="error"]')).toContainText(
    "No solution — r1c1 and r1c2 both hold 1 in row 1",
  );
});

for (const previousEntry of [emptyPuzzleEntry, contradictoryPuzzleEntry]) {
  test(`blocks an unreadable share link after ${previousEntry} and accepts replacement input`, async ({
    page,
  }) => {
    await page.goto(solverPagePath);
    await page.locator(".solver-entry__input").fill(previousEntry);
    await page.locator(".solver-entry__input").fill(unreadableSharedPuzzleLink);

    await expect(page.locator('.solver-notice[data-tone="error"]')).toContainText(
      "That share link could not be read",
    );
    await expect(page.getByRole("button", { name: "Solve step by step" })).toBeDisabled();

    await page.getByRole("button", { name: "Solve step by step" }).dispatchEvent("click");

    await expect(page.locator(".solver-result")).toHaveCount(0);
    await page.locator(".solver-entry__input").fill(pastedPuzzle);

    await expect(page.getByRole("button", { name: "Solve step by step" })).toBeEnabled();
    await expect(page.locator('.solver-notice[data-tone="error"]')).toHaveCount(0);
    await page.getByRole("button", { name: "Solve step by step" }).click();

    await expect(page.locator('.solver-notice[data-tone="success"]')).toContainText(
      "Verified unique",
    );
    await page.locator(".solver-entry__input").fill(unreadableSharedPuzzleLink);

    await expect(page.locator('.solver-notice[data-tone="error"]')).toContainText(
      "That share link could not be read",
    );
    await page.locator(".solver-entry__input").fill(sharedPuzzleLink);

    await expect(page.locator(".solver-entry__input")).toHaveValue(sharedPuzzleEntry);
    await expect(page.getByRole("button", { name: "Solve step by step" })).toBeEnabled();
    await expect(page.locator('.solver-notice[data-tone="error"]')).toHaveCount(0);
  });
}

test("keeps the puzzle entry disabled until the page can handle it", async ({ page }) => {
  const releaseScripts = await holdScripts(page);
  await page.goto(solverPagePath, { waitUntil: "commit" });

  await expect(page.locator(".solver-entry__input")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Load a sample puzzle" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Solve step by step" })).toBeDisabled();
  releaseScripts();

  await page.locator(".solver-entry__input").fill(sharedPuzzleLink);

  await expect(page.locator(".solver-entry__input")).toHaveValue(sharedPuzzleEntry);
  await expect(page.getByRole("button", { name: "Solve step by step" })).toBeEnabled();
});

test("blocks solving while a share link is loading", async ({ page }) => {
  await page.goto(solverPagePath);
  await page.locator(".solver-entry__input").fill(contradictoryPuzzleEntry);
  const releaseScripts = await holdScripts(page);
  await page.locator(".solver-entry__input").fill(sharedPuzzleLink);

  await expect(page.getByRole("button", { name: "Solve step by step" })).toBeDisabled();
  releaseScripts();

  await expect(page.locator(".solver-entry__input")).toHaveValue(sharedPuzzleEntry);
  await expect(page.getByRole("button", { name: "Solve step by step" })).toBeEnabled();
});
