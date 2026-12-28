import { expect, test } from "@playwright/test";

import { openChatWidget } from "../src/widget/util/open-chat-widget.util.ts";

test("moves the focus to the next button when the back button of a hint disappears", async ({
  page,
}) => {
  const widget = await openChatWidget(page);
  const nextButton = widget.getByRole("button", { name: "Next", exact: true });
  const previousButton = widget.getByRole("button", { name: "Previous step" });

  await widget.getByRole("button", { name: /hint/iu }).first().click();
  await expect(nextButton).toBeVisible();
  await expect(previousButton).toHaveCount(0);

  for (const isKeyboard of [false, true]) {
    await nextButton.click();
    await (isKeyboard ? previousButton.press("Enter") : previousButton.click());
    await expect(previousButton).toHaveCount(0);
    await expect(nextButton).toBeFocused();
    expect(await nextButton.evaluate((button) => button.matches(":focus-visible"))).toBe(
      isKeyboard,
    );
  }
});

test("keeps the cell chosen during a hint when the hint closes", async ({ page }) => {
  const widget = await openChatWidget(page);
  const nextButton = widget.getByRole("button", { name: "Next", exact: true });
  const chosenCell = widget.getByRole("gridcell", { name: /^R5C5/u });

  await widget.getByRole("gridcell", { name: /^R1C3/u }).press("h");
  await expect(nextButton).toBeVisible();
  await chosenCell.click();
  await chosenCell.press("Escape");

  await expect(nextButton).toHaveCount(0);
  await expect(chosenCell).toHaveAttribute("aria-selected", "true");
  await expect(chosenCell).toBeFocused();
});
