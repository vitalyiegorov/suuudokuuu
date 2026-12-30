import { expect, test } from "@playwright/test";
import {
  SITE_LINKS,
  SITE_ORIGIN,
  TECHNIQUE_PAGES,
  easySudokuPageMetadata,
} from "@suuudokuuu/landing-app/site";

import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";

const arabicEasyPath = "/ar/sudoku/easy";
const arabicHiddenSinglePath = "/ar/techniques/hidden-single";
const spanishEasyPath = "/es/sudoku/easy";
const localizedLastSteps = [
  { lastStep: "إذن ضع 3 في", path: arabicHiddenSinglePath },
  { lastStep: "احذف: 1 من", path: "/ar/techniques/pointing-pair" },
  { lastStep: "Elimina: el 2 de r7c4.", path: "/es/techniques/x-wing" },
  { lastStep: "Приберіть: 5 з r3c2.", path: "/uk/techniques/box-line-reduction" },
];

test("serves translated chat actions and the plugin link label in the Spanish home HTML", async ({
  request,
}) => {
  const html = await fetchPageHtml(request, "/es");

  expect(html).toContain(">Juega en ChatGPT</a>");
  expect(html).toContain(">Añadir a Claude</a>");
  expect(html).toContain(">Añade primero el plugin</a>");
});

test("serves a right-to-left tier page with its own canonical, title and localized sibling links", async ({
  request,
}) => {
  const html = await fetchPageHtml(request, arabicEasyPath);

  expect(html).toContain('<html dir="rtl" lang="ar">');
  expect(html).toContain(`<h1>${easySudokuPageMetadata.translations?.ar?.headline}</h1>`);
  expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${arabicEasyPath}"/>`);
  expect(html).toContain('href="/ar/sudoku/medium"');
});

test("links the localized booklet where one exists and the English booklet elsewhere", async ({
  request,
}) => {
  expect(await fetchPageHtml(request, "/de/printable/hard")).toContain(
    'href="/de/printable/hard.pdf"',
  );
  expect(await fetchPageHtml(request, "/uk/printable/hard")).toContain(
    'href="/uk/printable/hard.pdf"',
  );
  expect(await fetchPageHtml(request, "/hi/printable/hard")).toContain(
    'href="/printable/hard.pdf"',
  );
});

test("opens the live board with its labels in the page language", async ({ page }) => {
  await page.goto(spanishEasyPath);
  await page.getByRole("button", { name: "Juega este sudoku aquí" }).click();

  await expect(page.getByRole("grid", { name: "Tablero de sudoku interactivo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Juega en Fácil en la app completa" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Juega en ChatGPT" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Añadir a Claude" })).toHaveAttribute(
    "href",
    SITE_LINKS.CLAUDE_PLUGIN,
  );
  await expect(page.getByRole("link", { name: "Añade primero el plugin" })).toBeVisible();
});

test("teaches a technique in Arabic with a left-to-right board, Arabic steps and Arabic neighbours", async ({
  page,
}) => {
  const translation = Object.values(TECHNIQUE_PAGES).find(({ path }) =>
    arabicHiddenSinglePath.endsWith(path),
  )?.translations?.ar;

  expect(translation).toBeDefined();
  await page.goto(arabicHiddenSinglePath);

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(translation?.headline ?? "");
  await expect(page.locator(".page-chain a[href='/ar/techniques/naked-single']")).toBeVisible();
  await expect(page.locator(".page-chain a[href='/ar/techniques/pointing-pair']")).toBeVisible();

  await page.locator(".technique-embed__static .hero__cta").click();

  const liveBoard = page.locator(".technique-embed__live .field-board");

  await expect(liveBoard).toHaveCSS("direction", "ltr");
  await expect(page.locator(".field-step-player__narration")).toContainText(
    translation?.title ?? "",
  );
  await expect(page.locator(".technique-embed__live")).not.toContainText(/[A-Za-z]{3,}/u);
});

for (const { lastStep, path } of localizedLastSteps) {
  test(`ends the steps of ${path} in the page language`, async ({ page }) => {
    await page.goto(path);
    await page.locator(".technique-embed__static .hero__cta").click();

    const narration = page.locator(".field-step-player__narration");

    await expect(narration).toHaveText(/.+/u);
    await page.locator(".field-step-player__controls button:focus").press("Enter");
    await expect(narration).toContainText(lastStep);
  });
}
