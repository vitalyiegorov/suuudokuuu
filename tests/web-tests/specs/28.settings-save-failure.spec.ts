import { expect, test } from "@playwright/test";
import {
  ChallengeModeSwitchSelectorsEnum,
  DifficultyComplexityOptionSelectorsEnum,
  HomeScreenSelectorsEnum,
  SettingsOptionSheetSelectorsEnum,
  SettingsScreenSelectorsEnum,
  SheetHeaderSelectorsEnum,
  ThemesScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { rewriteDatabaseMessages } from "../src/browser/util/rewrite-database-messages.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";

import type { Page } from "@playwright/test";

const failedSaveMessage = "Settings\nYour change could not be saved. Please try again.";
const difficultyCount = 7;
const easyIndex = 1;
const halfStop = 0.5;
const easyStopFraction = (easyIndex + halfStop) / difficultyCount;

const settingOptions = [
  { current: "English", other: "Deutsch", title: "Language" },
  { current: "Standard", other: "Large", title: "Number size" },
  { current: "Spacious", other: "Tight", title: "Cell spacing" },
  { current: "Follow system", other: "Always off", title: "Animations" },
];

const failSettingsSaves = async (page: Page) => {
  const dialogMessages: string[] = [];
  const pageErrors: string[] = [];

  page.on("dialog", async (dialog) => {
    dialogMessages.push(dialog.message());
    await dialog.accept();
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await rewriteDatabaseMessages(
    page,
    "^INSERT OR REPLACE INTO settings",
    "INSERT OR REPLACE INTO missing_table",
  );

  return { dialogMessages, pageErrors };
};

test("keeps the stored choice and explains it when a setting cannot be saved", async ({ page }) => {
  const { dialogMessages, pageErrors } = await failSettingsSaves(page);

  await page.goto("/settings");

  const settings = page.getByTestId(SettingsScreenSelectorsEnum.Root);
  const sheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);

  for (const [index, { current, other, title }] of settingOptions.entries()) {
    const option = settings.getByRole("link", { name: title });

    await expect(option).toContainText(current);
    await option.click();
    await sheet.getByText(other, { exact: true }).click();
    await expect.poll(() => dialogMessages).toHaveLength(index * 2 + 1);
    await sheet.getByText(other, { exact: true }).click();
    await expect.poll(() => dialogMessages).toHaveLength(index * 2 + 2);
    await expect(sheet).toBeVisible();
    await page.getByTestId(SheetHeaderSelectorsEnum.CloseButton).click();
    await expect(sheet).not.toBeVisible();
    await expect(option).toContainText(current);
  }

  expect(new Set(dialogMessages)).toEqual(new Set([failedSaveMessage]));
  expect(pageErrors).toEqual([]);
});

test("explains once when a switch or a theme cannot be saved", async ({ page }) => {
  const { dialogMessages, pageErrors } = await failSettingsSaves(page);

  await page.goto("/settings");

  const darkModeSwitch = page.getByTestId(SettingsScreenSelectorsEnum.DarkModeSwitch);

  await expect(darkModeSwitch).toHaveAttribute("aria-checked", "false");
  await darkModeSwitch.click();
  await expect.poll(() => dialogMessages).toHaveLength(1);
  await expect(darkModeSwitch).toHaveAttribute("aria-checked", "false");

  await page.goto("/settings/themes");

  const themes = page.getByTestId(ThemesScreenSelectorsEnum.Root);
  const classic = themes.getByRole("button", { name: "Classic", exact: true });
  const newspaper = themes.getByRole("button", { name: "Newspaper", exact: true });

  await expect(classic.locator("svg")).toHaveCount(2);
  await newspaper.click();
  await expect.poll(() => dialogMessages).toHaveLength(2);
  await expect(classic.locator("svg")).toHaveCount(2);
  await expect(newspaper.locator("svg")).toHaveCount(1);

  expect(dialogMessages).toEqual([failedSaveMessage, failedSaveMessage]);
  expect(pageErrors).toEqual([]);
});

test("explains once when a choice on the home screen cannot be saved", async ({ page }) => {
  const { dialogMessages, pageErrors } = await failSettingsSaves(page);

  await launchHome(page);

  const startButton = page.getByTestId(HomeScreenSelectorsEnum.StartButton);
  const challengeSwitch = page.getByTestId(ChallengeModeSwitchSelectorsEnum.Root);
  const slider = page.getByRole("slider", { name: "Difficulty" });
  const thumb = slider.locator(":scope > div").last();
  const getThumbFraction = async () => {
    const [rail, knob] = await Promise.all([slider.boundingBox(), thumb.boundingBox()]);

    return ((knob?.x ?? 0) + (knob?.width ?? 0) / 2 - (rail?.x ?? 0)) / (rail?.width ?? 1);
  };
  const standard = page.getByTestId(`${HomeScreenSelectorsEnum.MistakeOption}.3`);
  const getStandardColor = () =>
    standard.evaluate((element) => getComputedStyle(element).backgroundColor);
  const expectStoredChoice = async () => {
    await expect(startButton).toContainText("Easy · Standard");
    await expect(startButton).not.toContainText("Challenge");
    await expect.poll(getThumbFraction).toBeCloseTo(easyStopFraction, 2);
  };

  await expectStoredChoice();
  const selectedColor = await getStandardColor();

  await challengeSwitch.click();
  await expect.poll(() => dialogMessages).toHaveLength(1);
  await expect(challengeSwitch).toHaveAttribute("aria-checked", "false");
  await expectStoredChoice();

  await page.getByTestId(`${DifficultyComplexityOptionSelectorsEnum.Option}.Hard`).click();
  await expect.poll(() => dialogMessages).toHaveLength(2);
  await expectStoredChoice();

  await slider.click({ position: { x: 2, y: 20 } });
  await expect.poll(() => dialogMessages).toHaveLength(3);
  await expectStoredChoice();

  await page.getByTestId(`${HomeScreenSelectorsEnum.MistakeOption}.0`).click();
  await expect.poll(() => dialogMessages).toHaveLength(4);
  await expectStoredChoice();
  await expect.poll(getStandardColor).toBe(selectedColor);

  expect(dialogMessages).toEqual(Array.from({ length: 4 }, () => failedSaveMessage));
  expect(pageErrors).toEqual([]);
});
