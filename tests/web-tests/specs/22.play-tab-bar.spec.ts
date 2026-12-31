import { expect, test } from "@playwright/test";
import {
  DailyScreenSelectorsEnum,
  HistoryScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  MainTabLayoutSelectorsEnum,
  SettingsScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";
import vercelConfig from "@suuudokuuu/game-app/vercel.json";

import { launchHome } from "../src/game/util/launch-home.util.ts";

import type { Page } from "@playwright/test";

const tabs = [
  { tab: MainTabLayoutSelectorsEnum.Daily, path: "/daily", screen: DailyScreenSelectorsEnum.Root },
  {
    tab: MainTabLayoutSelectorsEnum.Stats,
    path: "/history",
    screen: HistoryScreenSelectorsEnum.Root,
  },
  {
    tab: MainTabLayoutSelectorsEnum.Settings,
    path: "/settings",
    screen: SettingsScreenSelectorsEnum.Root,
  },
  { tab: MainTabLayoutSelectorsEnum.Play, path: "/play", screen: HomeScreenSelectorsEnum.Root },
] as const;

const spaRoutePatterns = vercelConfig.routes.flatMap((route) =>
  "dest" in route && route.dest === "/_app/index.html" ? [new RegExp(route.src, "u")] : [],
);

const expectTabScreen = async (page: Page, { tab, path, screen }: (typeof tabs)[number]) => {
  await expect(page.getByTestId(screen)).toBeVisible();
  await expect(page).toHaveURL(path);
  await expect(page.getByTestId(tab)).toHaveAttribute("aria-selected", "true");
  for (const { tab: barItem } of tabs) {
    await expect(page.getByTestId(barItem)).toBeVisible();
  }
};

test("every tab bar item opens its screen at its URL with the bar shown", async ({ page }) => {
  await launchHome(page);

  for (const tab of tabs) {
    await page.getByTestId(tab.tab).click();
    await expectTabScreen(page, tab);
  }
});

test("Tab skips previously visited tabs when Settings is open", async ({ page }) => {
  await launchHome(page);
  await page.getByTestId(MainTabLayoutSelectorsEnum.Daily).click();
  await expect(page.getByTestId(DailyScreenSelectorsEnum.Root)).toBeVisible();
  const settingsTab = page.getByTestId(MainTabLayoutSelectorsEnum.Settings);
  await settingsTab.click();
  const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
  await expect(settings).toBeVisible();

  await settingsTab.press("Tab");
  if (await page.evaluate(() => document.activeElement === document.body)) {
    await page.keyboard.press("Tab");
  }
  expect(await settings.evaluate((screen) => screen.contains(document.activeElement))).toBe(true);
});

test("Tab keeps Settings controls between the header and floating menu in both directions", async ({
  page,
}) => {
  await launchHome(page);
  const settingsTab = page.getByTestId(MainTabLayoutSelectorsEnum.Settings);
  await settingsTab.click();
  const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
  await expect(settings).toBeVisible();

  const menuTop = await page
    .getByRole("tablist")
    .evaluate((menu) => menu.getBoundingClientRect().top);
  const titleBottom = await page
    .getByRole("heading", { name: "Settings", exact: true })
    .evaluate((title) => title.getBoundingClientRect().bottom);
  const controlCount = await settings.evaluate(
    (screen) => screen.querySelectorAll('[tabindex="0"]').length,
  );
  expect(controlCount).toBeGreaterThan(0);
  await settingsTab.focus();
  for (const key of ["Shift+Tab", "Tab"]) {
    const steps = key === "Tab" ? controlCount - 1 : controlCount;
    for (let index = 0; index < steps; index += 1) {
      await page.keyboard.press(key);
      const bounds = await settings.evaluate((screen) => {
        const control = document.activeElement;
        if (control === null || !screen.contains(control)) {
          throw new Error("Keyboard focus left Settings");
        }

        const { top, bottom } = control.getBoundingClientRect();

        return { top, bottom };
      });
      expect(bounds.top).toBeGreaterThanOrEqual(titleBottom);
      expect(bounds.bottom).toBeLessThanOrEqual(menuTop);
    }
  }
  await page.keyboard.press("Tab");
  await expect(settingsTab).toBeFocused();
});

for (const tab of tabs) {
  test(`a hard reload on ${tab.path} keeps the app screen and the tab bar`, async ({ page }) => {
    expect(spaRoutePatterns.some((pattern) => pattern.test(tab.path))).toBe(true);

    await page.goto(tab.path);
    await expect(page.getByTestId(tab.screen)).toBeVisible();
    await page.reload();
    await expectTabScreen(page, tab);
  });
}

test("the arrow keys move focus along the tab bar and Enter opens the focused tab", async ({
  page,
}) => {
  await launchHome(page);

  const playTab = page.getByTestId(MainTabLayoutSelectorsEnum.Play);
  const settingsTab = page.getByTestId(MainTabLayoutSelectorsEnum.Settings);

  await expect(page.getByRole("tablist")).toBeVisible();
  await playTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId(MainTabLayoutSelectorsEnum.Daily)).toBeFocused();
  await page.keyboard.press("End");
  await expect(settingsTab).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(playTab).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(settingsTab).toBeFocused();
  await expect(page).toHaveURL("/play");

  await page.keyboard.press("Enter");
  await expect(page.getByTestId(SettingsScreenSelectorsEnum.Root)).toBeVisible();
  await expect(settingsTab).toHaveAttribute("aria-selected", "true");
});
