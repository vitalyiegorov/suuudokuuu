import { expect, test } from "@playwright/test";
import { SITE_LINKS } from "@suuudokuuu/landing-app/site";

import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";

const mobileWidth = 390;
const desktopWidth = 1280;
const fullCallToActionMargin = "40px";

test("shares the puzzle currently shown on the daily board", async ({ page }) => {
  await page.goto("/daily-sudoku");

  await expect(page.getByRole("link", { name: "Add the plugin first" })).toHaveAttribute(
    "href",
    SITE_LINKS.CHATGPT_PLUGIN,
  );

  await expect(page.getByRole("link", { name: "Add to Claude" })).toHaveAttribute(
    "href",
    SITE_LINKS.CLAUDE_PLUGIN,
  );

  const chatGptLink = page.getByRole("link", { name: "Play in ChatGPT" });
  const originalHref = await chatGptLink.getAttribute("href");
  await page.getByRole("button", { name: "Play this puzzle here" }).click();

  const board = page.getByRole("grid");
  await expect(board).toBeVisible();
  await expect(page.locator(".daily-puzzle__play > .hero__cta")).toHaveCSS(
    "margin-bottom",
    fullCallToActionMargin,
  );
  await expect(chatGptLink).toHaveAttribute("href", originalHref ?? "");

  const readBoard = () =>
    board
      .getByRole("gridcell")
      .evaluateAll((cells) =>
        cells
          .map((cell) =>
            cell.getAttribute("data-given") === "true" ? cell.textContent.trim() : ".",
          )
          .join(""),
      );
  const originalPuzzle = await readBoard();
  await page.getByRole("button", { name: /^New .* puzzle$/u }).click();
  await expect.poll(readBoard).not.toBe(originalPuzzle);

  const prompt = encodeURIComponent(`Use Suuudokuuu to play this Sudoku: ${await readBoard()}`);
  await expect(chatGptLink).toHaveAttribute("href", `https://chatgpt.com/?q=${prompt}`);
});

test("exports the links to both plugins in the hero and the footer", async ({ request }) => {
  const html = await fetchPageHtml(request, "/sudoku-in-chatgpt-and-claude");

  for (const [name, href] of [
    ["ChatGPT", SITE_LINKS.CHATGPT_PLUGIN],
    ["Claude", SITE_LINKS.CLAUDE_PLUGIN],
  ] as const) {
    const linkStart = `href="${href}" rel="noopener noreferrer" target="_blank">`;
    expect(html).toContain(`${linkStart}Add to ${name}</a>`);
    expect(html.slice(html.indexOf("<footer"))).toContain(`${linkStart}${name}</a>`);
  }
});

for (const width of [mobileWidth, desktopWidth]) {
  test(`keeps both setup anchors below the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/sudoku-in-chatgpt-and-claude");

    for (const name of ["ChatGPT", "Claude"]) {
      const link = page.locator(".how-to").getByRole("link", { name, exact: true });
      const href = await link.getAttribute("href");
      await link.click();
      await expect(page).toHaveURL((url) => url.hash === href);
      await expect
        .poll(() =>
          page.locator(".chat-sudoku__setup section:target").evaluate((section) => {
            const headerBottom =
              document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? Infinity;

            return section.getBoundingClientRect().top - headerBottom;
          }),
        )
        .toBeGreaterThanOrEqual(0);
    }
  });
}
