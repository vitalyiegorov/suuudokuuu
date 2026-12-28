import { expect, test } from "@playwright/test";

import { openChatWidget } from "../src/widget/util/open-chat-widget.util.ts";

const menuPadding = { x: 24, y: 4 };
const gameUrlPattern = /^https:\/\/www\.suuudokuuu\.com\//u;

test("keeps the menu open after a press that focuses nothing, then opens the game", async ({ context, page }) => {
  await context.route(gameUrlPattern, (route) => route.fulfill({ body: "" }));
  const widget = await openChatWidget(page);
  const menu = widget.getByRole("menu");

  await widget.getByRole("button", { name: "More options" }).click();
  await menu.click({ position: menuPadding });
  await expect(menu).toBeVisible();

  const gamePageOpened = context.waitForEvent("page");
  await widget.getByRole("menuitem", { name: "Open in Suuudokuuu" }).click();

  await expect(await gamePageOpened).toHaveURL(gameUrlPattern);
  await expect(menu).toHaveCount(0);
});
