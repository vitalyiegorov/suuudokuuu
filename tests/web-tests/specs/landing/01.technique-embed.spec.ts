import { expect, test } from "@playwright/test";
import { SITE_PLAY_URL } from "@suuudokuuu/landing-app/site";

import type { Locator } from "@playwright/test";

const staticSudokuCellCount = 81;
const liveBoardGridCellCount = 81;
const eliminatedCandidateValue = "2";
const eliminatedCandidateCellLabel = /^r7c4,/u;
const playableCellLabel = /^r2c7,/u;
const playableDigitValue = "9";
const maxStepAdvanceAttempts = 5;
const xyChainWitnessCandidateCount = 8;
const viewports = {
  phone: { width: 412, height: 839 },
  tablet: { width: 820, height: 1180 },
  desktop: { width: 1440, height: 900 },
};
const shortViewport = { width: 1024, height: 500 };

test("serves the full static worked example and prose before any JavaScript executes", async ({
  request,
}) => {
  const response = await request.get("/techniques/x-wing");

  expect(response.ok()).toBeTruthy();

  const html = await response.text();
  const staticCellMatches = html.match(/<td class="sudoku-cell"/gu) ?? [];

  expect(staticCellMatches).toHaveLength(staticSudokuCellCount);
  expect(html).toContain("<h1>X-Wing");
  expect(html).toContain("Sudoku Technique</h1>");
  expect(html).toContain(
    "An X-Wing is a fish pattern where a digit is confined to the same two lines",
  );
  expect(html).toContain("Show me step by step");
  expect(html).not.toContain('class="field-step-player');
});

test("gates the live board behind intent, then walks the elimination and takes digit input", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  const scriptRequestUrls: string[] = [];
  page.on("request", (requestObject) => {
    if (requestObject.resourceType() === "script") {
      scriptRequestUrls.push(requestObject.url());
    }
  });

  await page.goto("/techniques/x-wing");
  await expect(page.locator("td.sudoku-cell")).toHaveCount(staticSudokuCellCount);
  await page.waitForLoadState("networkidle");

  const scriptRequestCountBeforeGate = scriptRequestUrls.length;

  const staticDetails = page.locator(".technique-embed__static");
  await expect(staticDetails).toBeVisible();

  await page.getByRole("button", { name: "Show me step by step" }).click();

  const liveBoard = page.locator(".field-board");
  await expect(liveBoard.getByRole("gridcell")).toHaveCount(liveBoardGridCellCount);

  expect(scriptRequestUrls.length).toBeGreaterThan(scriptRequestCountBeforeGate);

  await expect(staticDetails).toHaveCount(1);
  await expect(staticDetails.locator("td.sudoku-cell")).toHaveCount(staticSudokuCellCount);
  await expect(staticDetails).toBeHidden();

  const narration = page.locator(".field-step-player__narration");
  await expect(narration).toHaveCount(1);
  await expect(narration).toHaveText(/.+/u);
  await expect(narration).toHaveAttribute("aria-live", "polite");
  await expect(page.getByRole("button", { name: "Next step" })).toBeFocused();
  const originalNarrationElement = await narration.elementHandle();
  const numberPad = page.locator(".field-number-pad");

  await expect(numberPad).toBeHidden();
  await page.getByRole("button", { name: "Try it yourself" }).click();
  await expect(numberPad).toBeVisible();
  await expect(narration).toBeEmpty();
  await page.getByRole("button", { name: "Show me the steps" }).click();

  await expect(narration).toHaveText(/.+/u);
  expect(
    await narration.evaluate(
      (element, originalElement) => element === originalElement,
      originalNarrationElement,
    ),
  ).toBe(true);
  await expect(liveBoard.locator("[data-pattern='true']").first()).toBeVisible();

  const targetCell = liveBoard.getByRole("gridcell", { name: eliminatedCandidateCellLabel });
  const targetCandidateIndex = Number(eliminatedCandidateValue) - 1;
  const targetCandidate = targetCell.locator(".field-cell__candidate").nth(targetCandidateIndex);

  const nextStepButton = page
    .locator(".field-step-player__controls")
    .getByRole("button", { name: "Next step" });

  for (
    let attempt = 0;
    attempt < maxStepAdvanceAttempts && (await nextStepButton.isVisible());
    attempt += 1
  ) {
    await nextStepButton.click();
  }

  await expect(nextStepButton).toHaveCount(0);
  await expect(targetCandidate).toHaveAttribute("data-eliminated", "true");
  await expect(targetCandidate).toHaveAttribute("data-present", "true");

  await page
    .locator(".field-step-player__controls")
    .getByRole("button", { name: "Apply to the board" })
    .click();

  await expect(narration).toHaveCount(1);
  await expect(narration).toBeEmpty();
  expect(
    await narration.evaluate(
      (element, originalElement) => element === originalElement,
      originalNarrationElement,
    ),
  ).toBe(true);
  await expect(liveBoard.locator("[data-pattern='true']")).toHaveCount(0);
  await expect(liveBoard.getByRole("gridcell").first()).toBeFocused();
  await expect(targetCandidate).toHaveAttribute("data-eliminated", "false");
  await expect(targetCandidate).toHaveAttribute("data-present", "false");

  const presentCandidates = liveBoard.locator("[data-present='true']");
  const presentCandidateCount = await presentCandidates.count();
  const notesButton = page.getByRole("button", { name: "Notes", exact: true });

  expect(presentCandidateCount).toBeGreaterThan(0);
  await notesButton.click();
  await expect(notesButton).toHaveAttribute("aria-pressed", "true");
  await expect(presentCandidates).toHaveCount(presentCandidateCount);
  await notesButton.click();

  await liveBoard.getByRole("gridcell", { name: playableCellLabel }).click();
  await page
    .getByRole("button", { name: new RegExp(`^Enter ${playableDigitValue},`, "u") })
    .click();

  const selectedCell = liveBoard.locator("[aria-selected='true']");
  await expect(selectedCell.locator(".field-cell__value")).toHaveText(playableDigitValue);

  const playFullPuzzlesLink = page.locator(".technique-embed__footer a", {
    hasText: "Play full puzzles",
  });
  await expect(playFullPuzzlesLink).toHaveAttribute("href", SITE_PLAY_URL);

  expect(consoleErrors).toEqual([]);
});

test("reads the written steps of an Empty Rectangle out in order", async ({ page }) => {
  await page.goto("/techniques/empty-rectangle");
  await page.getByRole("button", { name: "Show me step by step" }).click();

  const narration = page.locator(".field-step-player__narration");

  await expect(narration).toHaveText(/^In box 1, the digit 1 fits only row 1 and column 2\./u);
  await page.getByRole("button", { name: "Next step" }).click();
  await expect(narration).toHaveText(/erase 1 from r7c2\.$/u);
});

test("draws the whole X-Chain witness on its first slide and retracts it past the chain", async ({
  page,
}) => {
  await page.goto("/techniques/x-chain");
  await page.getByRole("button", { name: "Show me step by step" }).click();

  const witness = page.locator(".field-board__witness");
  const candidates = witness.locator("[data-candidate]");

  await expect(candidates).not.toHaveCount(0);
  await expect(witness.locator("line")).toHaveCount((await candidates.count()) - 1);
  await expect(witness.locator('line[data-link="WEAK"]')).not.toHaveCount(0);

  await page.getByRole("button", { name: "Next step" }).click();
  await expect(witness).toHaveCount(0);

  await page.getByRole("button", { name: "Previous step" }).click();
  await expect(witness.locator('line[data-link="STRONG"]')).not.toHaveCount(0);
});

test("keeps different digits in one XY-Chain cell as distinct witness candidates", async ({
  page,
}) => {
  await page.goto("/techniques/xy-chain");
  await page.getByRole("button", { name: "Show me step by step" }).click();

  const witness = page.locator(".field-board__witness");

  await expect(witness.locator("[data-candidate]")).toHaveCount(xyChainWitnessCandidateCount);
  await expect(witness.locator('[data-candidate="8-6-2"]')).toHaveCount(1);
  await expect(witness.locator('[data-candidate="8-6-6"]')).toHaveCount(1);
});

for (const [device, viewport] of Object.entries(viewports)) {
  for (const technique of ["aic", "cell-forcing-chain"]) {
    test(`keeps the board width during the ${technique} walkthrough on ${device}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/techniques/${technique}`);
      await page.getByRole("button", { name: "Show me step by step" }).click();

      const getRightEdge = (locator: Locator) =>
        locator.evaluate((element) => element.getBoundingClientRect().right);
      const liveGame = page.locator(".field-game");
      const narration = page.locator(".field-step-player__narration");
      const nextStepButton = page.getByRole("button", { name: "Next step" });
      const initialRightEdge = await getRightEdge(liveGame);

      const expectWalkthroughToFit = async () => {
        await expect(narration).not.toBeEmpty();
        expect(await getRightEdge(liveGame)).toBe(initialRightEdge);
        expect(await getRightEdge(narration)).toBeLessThanOrEqual(initialRightEdge);
      };

      await expectWalkthroughToFit();

      for (
        let attempt = 0;
        attempt < maxStepAdvanceAttempts && (await nextStepButton.isVisible());
        attempt += 1
      ) {
        await nextStepButton.click();
        await expectWalkthroughToFit();
      }

      await expect(nextStepButton).toHaveCount(0);
    });
  }
}

test("keeps the step controls in a short window", async ({ page }) => {
  await page.setViewportSize(shortViewport);
  await page.goto("/techniques/x-wing");
  await page.getByRole("button", { name: "Show me step by step" }).click();

  const forwardButton = page.locator(".field-step-player [data-primary='true']");
  await expect(forwardButton).toBeFocused();
  await expect(forwardButton).toBeInViewport({ ratio: 0.99 });
});
