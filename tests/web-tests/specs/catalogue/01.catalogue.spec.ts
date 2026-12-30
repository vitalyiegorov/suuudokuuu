import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "@playwright/test";
import { CatalogueSelectorsEnum } from "@suuudokuuu/game-app/selectors";

const root = join(__dirname, "../../../..");
const catalogueComponents = join(root, "apps/game-app/src/catalogue/component");
const colorSchemes = ["light", "dark"] as const;
const directions = { ltr: "en-US", rtl: "ar" };
const appFont = "[dir=rtl] * { font-family: Inter_500Medium !important; }";

for (const colorScheme of colorSchemes) {
  for (const [direction, locale] of Object.entries(directions)) {
    test.describe(`${colorScheme} ${direction}`, () => {
      test.use({ colorScheme, locale });

      for (const [section, testId] of Object.entries(CatalogueSelectorsEnum)) {
        test(`${section} match the reference pictures`, async ({ page }) => {
          await page.goto("/catalogue");
          await page.addStyleTag({ content: appFont });
          await expect(page.getByTestId(testId)).toHaveScreenshot(
            `${section.toLowerCase()}-${colorScheme}-${direction}.png`,
            { maxDiffPixelRatio: 0.005 },
          );
        });
      }
    });
  }
}

test("shows text in the system font where Inter has no letters", async ({ browser }) => {
  for (const [locale, fontFamily] of [
    ["en-US", /^Inter_/u],
    ["ar", /^system-ui/u],
  ] as const) {
    const page = await browser.newPage({ locale });

    await page.goto("/catalogue");
    await expect(page.getByText("Relaxed", { exact: true })).toHaveCSS("font-family", fontFamily);
    await page.close();
  }
});

test("shows every shared component", () => {
  const shared = readFileSync(join(root, "packages/ui/src/index.ts"), "utf8");
  const shown = readdirSync(catalogueComponents)
    .map((file) => readFileSync(join(catalogueComponents, file), "utf8"))
    .join("");
  const componentNames = [...shared.matchAll(/export \{ (App\w+) \}/gu)].map(
    ([, name = ""]) => name,
  );

  expect(componentNames.filter((name) => !new RegExp(`<${name}[\\s/>]`, "u").test(shown))).toEqual(
    [],
  );
});
