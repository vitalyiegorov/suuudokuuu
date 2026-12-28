import { expect, test } from "@playwright/test";
import { fetch as requestMcp } from "@suuudokuuu/mcp-app";
import * as Schema from "effect/Schema";

import type { FrameLocator, Page } from "@playwright/test";

const menuPadding = { x: 24, y: 4 };
const gameUrlPattern = /^https:\/\/www\.suuudokuuu\.com\//u;
const puzzle = ".4..19.......4.....9758....3..1...4......62.3..42..95...3...5.4.......182.....37.";

const decodeBoard = Schema.decodeUnknownSync(
  Schema.Struct({
    result: Schema.Struct({ contents: Schema.Tuple([Schema.Struct({ text: Schema.String })]) }),
  }),
);
const decodeToolResult = Schema.decodeUnknownSync(Schema.Struct({ result: Schema.Unknown }));

const callMcp = async (method: string, params: object): Promise<unknown> => {
  const response = await requestMcp(
    new Request("https://www.suuudokuuu.com/mcp", {
      method: "POST",
      headers: {
        Accept: "application/json, text/event-stream",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );

  return response.json();
};

const openChatWidget = async (page: Page): Promise<FrameLocator> => {
  const {
    result: {
      contents: [{ text: boardHtml }],
    },
  } = decodeBoard(await callMcp("resources/read", { uri: "ui://suuudokuuu/board.html" }));
  const { result: toolResult } = decodeToolResult(
    await callMcp("tools/call", { name: "play_sudoku", arguments: { puzzle } }),
  );

  await page.setContent('<iframe style="width: 700px; height: 900px"></iframe>');
  await page.evaluate(
    ([html, puzzleResult]) => {
      const frame = document.querySelector("iframe");
      const send = (message: object) =>
        frame?.contentWindow?.postMessage({ jsonrpc: "2.0", ...message }, "*");

      window.addEventListener(
        "message",
        ({
          data,
        }: MessageEvent<{ id: number; method: string; params?: { protocolVersion?: string } }>) => {
          if (data.method === "ui/initialize") {
            send({
              id: data.id,
              result: {
                protocolVersion: data.params?.protocolVersion,
                hostInfo: { name: "Test chat", version: "1" },
                hostCapabilities: {},
                hostContext: {},
              },
            });
          }

          if (data.method === "ui/notifications/initialized") {
            send({ method: "ui/notifications/tool-result", params: puzzleResult });
          }
        },
      );
      frame?.setAttribute("srcdoc", html);
    },
    [boardHtml, toolResult] as const,
  );

  return page.frameLocator("iframe");
};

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

test("keeps the menu open after a press that focuses nothing, then opens the game", async ({
  context,
  page,
}) => {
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
