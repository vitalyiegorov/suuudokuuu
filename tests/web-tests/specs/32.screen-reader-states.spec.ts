import { expect, test } from "@playwright/test";
import {
  AutoCandidatesButtonSelectorsEnum,
  CandidateInputItemSelectorsEnum,
  GameScreenSelectorsEnum,
  HomeScreenSelectorsEnum,
  ImportScreenSelectorsEnum,
  InputModeButtonSelectorsEnum,
  SettingsOptionSheetSelectorsEnum,
  SettingsScreenSelectorsEnum,
  SharedScreenSelectorsEnum,
  ThemesScreenSelectorsEnum,
} from "@suuudokuuu/game-app/selectors";

import { getCellTestId } from "../src/game/util/get-cell-test-id.util.ts";
import { getValueButtonTestId } from "../src/game/util/get-value-button-test-id.util.ts";
import { launchHome } from "../src/game/util/launch-home.util.ts";
import { SharedLinksConstant } from "../src/share/constant/shared-links.constant.ts";
import { openSharedPuzzle } from "../src/share/util/open-shared-puzzle.util.ts";

import type { Locator } from "@playwright/test";

const gameScreenTimeoutMilliseconds = 15000;
const importPuzzle =
  "003020600900305001001806400008102900700000008006708200002609500800203009005010300";

const expectPressed = async (control: Locator, isPressed: boolean): Promise<void> => {
  await expect(control).toHaveRole("button");
  await expect(control).toHaveAttribute("aria-pressed", String(isPressed));
};

const expectToggle = async (control: Locator): Promise<void> => {
  await expectPressed(control, false);
  await control.click();
  await expectPressed(control, true);
  await control.click();
  await expectPressed(control, false);
};

test("reports the toggles, the selected cell and unusable digits to screen readers", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/settings");

  const keepSelectedSwitch = page.getByRole("switch", { name: "Keep cell selected" });

  await keepSelectedSwitch.click();
  await expect(keepSelectedSwitch).toHaveAttribute("aria-checked", "false");

  await openSharedPuzzle(page, SharedLinksConstant.revealHintPuzzle);
  await page.getByTestId(SharedScreenSelectorsEnum.ConfirmButton).click();
  await expect(page.getByTestId(GameScreenSelectorsEnum.Root)).toBeVisible({
    timeout: gameScreenTimeoutMilliseconds,
  });

  const blankCell = page.getByTestId(getCellTestId(0, 1));
  const givenCell = page.getByTestId(getCellTestId(0, 0));
  const digit = page.getByTestId(getValueButtonTestId(1));

  await expectPressed(blankCell, false);
  await blankCell.click();
  await expectPressed(blankCell, true);
  await expect(digit).toBeEnabled();
  await page.getByTestId(getValueButtonTestId(4)).click();
  await expect(page.locator("[aria-live=polite]")).toContainText("Wrong value. Mistake 1 of");

  await expectToggle(page.getByTestId(AutoCandidatesButtonSelectorsEnum.Root));

  await givenCell.click();
  await expectPressed(givenCell, true);
  await expectPressed(blankCell, false);
  await expect(digit).toHaveAttribute("aria-disabled", "true");
  await digit.click({ force: true });
  await expectPressed(givenCell, true);

  const inputModeButton = page.getByTestId(InputModeButtonSelectorsEnum.Root);
  const noteDigit = page.getByTestId(`${CandidateInputItemSelectorsEnum.Button}.1`);

  await expectPressed(inputModeButton, false);
  await inputModeButton.click();
  await expectPressed(inputModeButton, true);
  await expect(noteDigit).toHaveAttribute("aria-disabled", "true");
  await noteDigit.click({ force: true });
  await expectPressed(givenCell, true);

  await blankCell.click();
  await expect(noteDigit).toBeEnabled();
  await expectToggle(noteDigit);

  await inputModeButton.click();
  await expectPressed(inputModeButton, false);

  await page.getByTestId(GameScreenSelectorsEnum.Score).click();
  await expectPressed(blankCell, false);

  expect(pageErrors).toEqual([]);
});

test("reports the chosen option, theme, mistakes limit and import cell to screen readers", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/settings");

  const cellSpacingOption = page.getByTestId(SettingsScreenSelectorsEnum.CellSpacingOption);
  const sheet = page.getByTestId(SettingsOptionSheetSelectorsEnum.Root);
  const spacious = sheet.getByRole("button", { name: /^Spacious/u });
  const tight = sheet.getByRole("button", { name: /^Tight/u });

  await cellSpacingOption.click();
  await expectPressed(spacious, true);
  await expectPressed(tight, false);
  await tight.click();
  await expect(sheet).not.toBeVisible();
  await cellSpacingOption.click();
  await expectPressed(tight, true);
  await expectPressed(spacious, false);

  await page.goto("/settings/themes");

  const themes = page.getByTestId(ThemesScreenSelectorsEnum.Root);
  const classic = themes.getByRole("button", { name: "Classic", exact: true });
  const newspaper = themes.getByRole("button", { name: "Newspaper", exact: true });

  await expectPressed(classic, true);
  await expectPressed(newspaper, false);
  await newspaper.click();
  await expectPressed(newspaper, true);
  await expectPressed(classic, false);

  await launchHome(page);

  const standard = page.getByTestId(`${HomeScreenSelectorsEnum.MistakeOption}.3`);
  const hardcore = page.getByTestId(`${HomeScreenSelectorsEnum.MistakeOption}.0`);

  await expect(standard).toHaveAccessibleName("Standard, Three mistakes");
  await expectPressed(standard, true);
  await expectPressed(hardcore, false);
  await hardcore.click();
  await expectPressed(hardcore, true);
  await expectPressed(standard, false);

  await page.goto(`/import?puzzle=${importPuzzle}`);

  const importCell = page.getByTestId(`${ImportScreenSelectorsEnum.Cell}.0-1`);

  await expectPressed(importCell, false);
  await importCell.click();
  await expectPressed(importCell, true);

  expect(pageErrors).toEqual([]);
});
