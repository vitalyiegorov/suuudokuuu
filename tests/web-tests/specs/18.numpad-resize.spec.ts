import { expect, test } from "@playwright/test";
import { UndoButtonSelectorsEnum } from "@suuudokuuu/game-app/selectors";

import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { startNewGame } from "../src/game/util/start-new-game.util.ts";

for (const { digitSize, ...portrait } of [
  { digitSize: "56px", width: 375, height: 667 },
  { digitSize: "76px", width: 768, height: 1024 },
]) {
  test(`resizes active numpad digits through ${portrait.width}×${portrait.height} and back`, async ({
    page,
  }) => {
    await page.setViewportSize(portrait);
    await launchHome(page);
    await startNewGame(page);
    const digit = page.getByTestId(getValueButtonTestId(9));
    await expect(digit).toHaveCSS("width", digitSize);
    await expect(digit).toHaveCSS("height", digitSize);
    const undo = page.getByTestId(UndoButtonSelectorsEnum.Root);
    const portraitToolSize = await undo.evaluate((element) => getComputedStyle(element).width);
    const portraitFontSize = await digit
      .getByText("9", { exact: true })
      .evaluate((element) => getComputedStyle(element).fontSize);

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(digit).toHaveCSS("width", "88px");
    await expect(digit).toHaveCSS("height", "88px");
    await expect(undo).not.toHaveCSS("width", portraitToolSize);

    await page.setViewportSize(portrait);
    await expect(undo).toHaveCSS("width", portraitToolSize);
    await expect(digit).toHaveCSS("width", digitSize);
    await expect(digit).toHaveCSS("height", digitSize);
    await expect(digit.getByText("9", { exact: true })).toHaveCSS("font-size", portraitFontSize);
    for (const value of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      await expect(page.getByTestId(getValueButtonTestId(value))).toBeInViewport({ ratio: 1 });
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(digit).toHaveCSS("width", "88px");
  });
}

test("shows every digit without scrolling in an 800×600 window", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await launchHome(page);
  await startNewGame(page);
  for (const value of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    await expect(page.getByTestId(getValueButtonTestId(value))).toBeInViewport({ ratio: 1 });
  }
  const numpadOverflow = await page.getByTestId(getValueButtonTestId(9)).evaluate((digit) => {
    let scroller = digit.parentElement;
    while (scroller && getComputedStyle(scroller).overflowY !== "auto") {
      scroller = scroller.parentElement;
    }

    return scroller && scroller.scrollHeight - scroller.clientHeight;
  });
  expect(numpadOverflow).toBe(0);
});
