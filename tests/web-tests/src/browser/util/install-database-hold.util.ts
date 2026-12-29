import type { Page } from "@playwright/test";

const heldAttribute = "data-database-held";
const releaseEvent = "database-release";

export const installDatabaseHold = async (page: Page) => {
  await page.addInitScript(
    ([attribute, event]) => {
      window.Worker = class extends Worker {
        override postMessage(message: unknown) {
          if (document.documentElement.hasAttribute(attribute)) {
            document.addEventListener(event, () => super.postMessage(message, []), { once: true });
          } else {
            super.postMessage(message, []);
          }
        }
      };
    },
    [heldAttribute, releaseEvent] as const,
  );

  return {
    hold: () =>
      page.evaluate(
        (attribute) => document.documentElement.setAttribute(attribute, ""),
        heldAttribute,
      ),
    release: () =>
      page.evaluate(
        ([attribute, event]) => {
          document.documentElement.removeAttribute(attribute);
          document.dispatchEvent(new Event(event));
        },
        [heldAttribute, releaseEvent] as const,
      ),
  };
};
