import { expect, test } from "@playwright/test";
import { HomeScreenSelectorsEnum } from "@suuudokuuu/game-app/selectors";

import { getVisibleByTestId } from "../src/browser/util/get-visible-by-test-id.util.ts";

test("a landing tier link preselects that difficulty on Play and ignores unknown values", async ({
  page,
}) => {
  await page.goto("/play?difficulty=Hard");
  await expect(getVisibleByTestId(page, HomeScreenSelectorsEnum.StartButton)).toContainText("Hard");

  await page.goto("/play?difficulty=Newbie");
  await expect(getVisibleByTestId(page, HomeScreenSelectorsEnum.StartButton)).toContainText(
    "Newbie",
  );

  await page.goto("/play?difficulty=Impossible");
  await expect(getVisibleByTestId(page, HomeScreenSelectorsEnum.StartButton)).toContainText(
    "Newbie",
  );
});
