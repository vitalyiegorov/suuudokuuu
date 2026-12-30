import { expect, test } from "@playwright/test";
import { SITE_ORIGIN, homePageMetadata } from "@suuudokuuu/landing-app/site";

import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";
import { readJsonLdSchema } from "../../src/website/util/read-json-ld-schema.util.ts";

import type { Page } from "@playwright/test";

const spanishHomePath = "/es";
const englishOnlyPagePath = "/techniques/swordfish";
const narrowViewportWidth = 320;
const phoneViewportWidth = 390;
const tabletViewportWidth = 768;

test("serves the Spanish home page as a Spanish document in the home hreflang cluster", async ({
  request,
}) => {
  const html = await fetchPageHtml(request, spanishHomePath);

  expect(html).toContain('<html dir="ltr" lang="es">');
  expect(html).toContain(`<h1>${homePageMetadata.translations?.es?.headline}</h1>`);
  expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${spanishHomePath}"/>`);
  expect(html).toContain(`<link rel="alternate" hrefLang="en" href="${SITE_ORIGIN}"/>`);
  expect(html).toContain(`<link rel="alternate" hrefLang="x-default" href="${SITE_ORIGIN}"/>`);
  expect(readJsonLdSchema(html, "WebSite")).toMatchObject({
    url: `${SITE_ORIGIN}${spanishHomePath}`,
    inLanguage: "es",
  });
});

test("offers the language switcher on every page, linking each language to its translation or its home page", async ({
  page,
}) => {
  await page.goto("/");

  const languages = page.getByRole("navigation", { name: "Language" });

  await languages.locator("summary").click();
  await expect(languages.getByRole("link", { name: "English" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await languages.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(spanishHomePath);

  const spanishLanguages = page.getByRole("navigation", { name: "Idioma" });

  await spanishLanguages.locator("summary").click();
  await expect(spanishLanguages.getByRole("link", { name: "Español" })).toBeInViewport();
  await expect(spanishLanguages.getByRole("link", { name: "Español" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.goto(englishOnlyPagePath);
  await languages.locator("summary").click();

  await expect(languages.getByRole("link", { name: "English" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(languages.getByRole("link", { name: "Español" })).toHaveAttribute(
    "href",
    spanishHomePath,
  );
});

const readHeaderBoxes = (page: Page) =>
  Promise.all([
    page.locator(".site-header").boundingBox(),
    page.locator(".site-header__nav").boundingBox(),
  ]);

test("keeps the same header layout on translated and English-only pages on a desktop", async ({
  page,
}) => {
  await page.goto("/how-to-play");

  const translatedHeaderBoxes = await readHeaderBoxes(page);

  await page.goto(englishOnlyPagePath);

  expect(await readHeaderBoxes(page)).toEqual(translatedHeaderBoxes);
  await expect(page.locator(".site-header__menu-button")).toBeHidden();
});

for (const viewportWidth of [narrowViewportWidth, phoneViewportWidth, tabletViewportWidth]) {
  test(`opens the same menu on translated and English-only pages at ${viewportWidth}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewportWidth, height: 800 });
    await page.goto("/how-to-play");

    const menuButton = page.getByRole("button", { name: "Menu" });
    const navigation = page.getByRole("navigation", { name: "Primary" });

    await expect(navigation).toBeHidden();
    await menuButton.click();

    const translatedHeaderBoxes = await readHeaderBoxes(page);

    await page.goto(englishOnlyPagePath);
    await menuButton.click();

    expect(await readHeaderBoxes(page)).toEqual(translatedHeaderBoxes);

    await navigation.getByRole("link", { name: "Printable" }).click();
    await expect(page).toHaveURL("/printable");
    await expect(navigation).toBeHidden();
  });
}

for (const [pagePath, menuLabel] of [
  ["/how-to-play", "Menu"],
  ["/ar/how-to-play", "القائمة"],
] as const) {
  test(`keeps the language list inside a narrow viewport without moving the header on ${pagePath}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: narrowViewportWidth, height: 640 });
    await page.goto(pagePath);

    const header = page.locator(".site-header");
    const headerBoxBefore = await header.boundingBox();

    await page.getByRole("button", { name: menuLabel }).click();

    const languageList = page.locator(".language-switcher__list");

    await expect(languageList).toBeVisible();

    const languageListBox = await languageList.boundingBox();
    const languageListEnd = (languageListBox?.x ?? 0) + (languageListBox?.width ?? 0);

    expect(languageListBox?.x).toBeGreaterThanOrEqual(0);
    expect(languageListEnd).toBeLessThanOrEqual(narrowViewportWidth);
    expect(await header.boundingBox()).toEqual(headerBoxBefore);
  });
}
